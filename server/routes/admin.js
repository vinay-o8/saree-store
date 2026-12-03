const router = require('express').Router();
const multer = require('multer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const StockHistory = require('../models/StockHistory');
const cloudinary = require('../utils/cloudinary');
const { adminOnly, can } = require('../middleware/auth');
const { adjust, restore } = require('../utils/stock');
const { sendMail } = require('../utils/mail');
const { getSettings } = require('../utils/settings');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const safe = (s) => String(s).replace(/[^\w ]/g, '');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 6);

router.use(adminOnly); // every admin route needs a valid admin token + active DB record

const uploadImages = (files = []) => Promise.all(files.map((f) => new Promise((ok, no) =>
  cloudinary.uploader.upload_stream({ folder: 'sarees' }, (e, r) => e ? no(e) : ok({ url: r.secure_url, publicId: r.public_id })).end(f.buffer))));

// ---- Products ----
router.get('/products', can('products'), async (req, res) => {
  const { q, category } = req.query;
  const f = { isDeleted: false, ...(category && { category }), ...(q && { name: new RegExp(safe(q), 'i') }) };
  res.json(await Product.find(f).populate('category', 'name').sort('-createdAt'));
});

router.post('/products', can('products'), upload.array('images', 8), async (req, res, next) => {
  try {
    const b = req.body;
    const images = await uploadImages(req.files);
    const p = await Product.create({ ...b, slug: slugify(b.name), images, stock: +b.stock || 0, maxStock: +b.maxStock || +b.stock || 0 });
    if (p.stock) await StockHistory.create({ product: p._id, productName: p.name, previousStock: 0, updatedStock: p.stock, change: p.stock, by: req.admin.email, reason: 'Initial stock' });
    res.status(201).json(p);
  } catch (e) { next(e); }
});

router.put('/products/:id', can('products'), upload.array('images', 8), async (req, res, next) => {
  try {
    const { stock, sold, isDeleted, ...rest } = req.body; // stock changes only via audited /stock endpoint
    const update = { ...rest };
    if (req.files?.length) update.$push = { images: { $each: await uploadImages(req.files) } };
    const p = await Product.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, update, { new: true, runValidators: true });
    p ? res.json(p) : res.status(404).json({ message: 'Not found' });
  } catch (e) { next(e); }
});

router.patch('/products/:id/active', can('products'), async (req, res) => {
  res.json(await Product.findByIdAndUpdate(req.params.id, { isActive: !!req.body.isActive }, { new: true }));
});

// Permanent delete: orders keep their own item snapshots, so history is preserved.
router.delete('/products/:id', can('products'), async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Not found' });
  await Promise.all(p.images.map((i) => i.publicId && cloudinary.uploader.destroy(i.publicId).catch(() => {})));
  await Product.deleteOne({ _id: p._id });
  res.json({ message: 'Deleted' });
});

// ---- Inventory ----
router.post('/products/:id/stock', can('inventory'), async (req, res, next) => {
  try {
    const { delta, set, reason = 'Manual update' } = req.body;
    res.json(await adjust(req.params.id, { delta, set, reason, by: req.admin.email }));
  } catch (e) { next(e); }
});
router.get('/stock-history', can('inventory'), async (req, res) => {
  res.json(await StockHistory.find(req.query.product ? { product: req.query.product } : {}).sort('-createdAt').limit(200));
});
router.get('/low-stock', can('inventory'), async (req, res) => {
  res.json(await Product.find({ isDeleted: false, $expr: { $lte: ['$stock', '$lowStockLevel'] } }).select('name sku stock lowStockLevel'));
});

// ---- Orders ----
router.get('/orders', can('orders'), async (req, res) => {
  const { q, from, to, status } = req.query;
  const f = {};
  if (q) f.orderNo = new RegExp(safe(q), 'i');
  if (status) f.status = status;
  if (from || to) f.createdAt = { ...(from && { $gte: new Date(from) }), ...(to && { $lte: new Date(to) }) };
  res.json(await Order.find(f).populate('user', 'name email mobile').sort('-createdAt').limit(200));
});

router.patch('/orders/:id/status', can('orders'), async (req, res) => {
  const { status } = req.body;
  if (!Order.STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ message: 'Not found' });
  if (['Cancelled', 'Returned/Refunded'].includes(status) && o.stockReserved) {
    for (const i of o.items) await restore(i.product, i.qty, req.admin.email, `${status} ${o.orderNo}`);
    o.stockReserved = false;
  }
  o.status = status; o.timeline.push({ status }); await o.save();
  if ((await getSettings()).notificationsEnabled) { const u = await User.findById(o.user); if (u) sendMail(u.email, `Order ${o.orderNo}: ${status}`, `<p>Hi ${u.name}, your order ${o.orderNo} is now <b>${status}</b>.</p>`); }
  res.json(o);
});

// ---- Customers ----
router.get('/customers', can('customers'), async (req, res) => {
  const q = req.query.q && safe(req.query.q);
  res.json(await User.find(q ? { $or: [{ name: new RegExp(q, 'i') }, { mobile: new RegExp(q) }] } : {}).sort('-createdAt').limit(200));
});
router.patch('/customers/:id/active', can('customers'), async (req, res) => {
  res.json(await User.findByIdAndUpdate(req.params.id, { isActive: !!req.body.isActive }, { new: true }));
});

// ---- Dashboard stats (real DB aggregates) ----
router.get('/stats', can('reports'), async (req, res) => {
  const active = ['Order Placed', 'Order Confirmed', 'Processing', 'Shipped', 'Out for Delivery'];
  const [rev, orders, customers, products, pending, done, cancelled, stock, lowStock] = await Promise.all([
    Order.aggregate([{ $match: { paymentStatus: 'Paid' } }, { $group: { _id: null, t: { $sum: '$total' } } }]),
    Order.countDocuments(), User.countDocuments(), Product.countDocuments({ isDeleted: false }),
    Order.countDocuments({ status: { $in: active } }), Order.countDocuments({ status: 'Delivered' }), Order.countDocuments({ status: 'Cancelled' }),
    Product.aggregate([{ $match: { isDeleted: false } }, { $group: { _id: null, t: { $sum: '$stock' } } }]),
    Product.countDocuments({ isDeleted: false, $expr: { $lte: ['$stock', '$lowStockLevel'] } }),
  ]);
  res.json({ revenue: rev[0]?.t || 0, orders, customers, products, pending, completed: done, cancelled, totalStock: stock[0]?.t || 0, lowStock });
});

module.exports = router;
