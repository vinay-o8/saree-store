const router = require('express').Router();
const bcrypt = require('bcryptjs');
const multer = require('multer');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Coupon = require('../models/Coupon');
const Setting = require('../models/Setting');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const StockHistory = require('../models/StockHistory');
const cloudinary = require('../utils/cloudinary');
const buildInvoice = require('../utils/invoice');
const { getSettings } = require('../utils/settings');
const { adminOnly, can } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
router.use(adminOnly);

// Single image upload (logo / banners)
router.post('/upload', can('settings'), upload.single('image'), (req, res, next) => {
  if (!req.file) return res.status(400).json({ message: 'No file' });
  cloudinary.uploader.upload_stream({ folder: 'branding' }, (e, r) => e ? next(e) : res.json({ url: r.secure_url })).end(req.file.buffer);
});

// ---- Settings ----
router.get('/settings', can('settings'), async (req, res) => res.json(await getSettings()));
router.put('/settings', can('settings'), async (req, res) => {
  const allowed = ['businessName', 'logoUrl', 'phone', 'email', 'whatsapp', 'address', 'deliveryCharge', 'freeDeliveryAbove', 'codEnabled', 'returnPolicy', 'shippingPolicy', 'banners', 'notificationsEnabled'];
  const upd = {}; allowed.forEach((k) => { if (req.body[k] !== undefined) upd[k] = req.body[k]; });
  res.json(await Setting.findOneAndUpdate({ key: 'main' }, upd, { upsert: true, new: true, runValidators: true }));
});

// ---- Coupons ----
router.get('/coupons', can('settings'), async (req, res) => res.json(await Coupon.find().sort('-_id')));
router.post('/coupons', can('settings'), async (req, res, next) => { try { res.status(201).json(await Coupon.create(req.body)); } catch (e) { next(e); } });
router.put('/coupons/:id', can('settings'), async (req, res) => res.json(await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true })));
router.delete('/coupons/:id', can('settings'), async (req, res) => { await Coupon.deleteOne({ _id: req.params.id }); res.json({ message: 'Deleted' }); });

// ---- Additional admin accounts with permissions ----
router.get('/admins', can('admins'), async (req, res) => res.json(await Admin.find().sort('createdAt')));
router.post('/admins', can('admins'), async (req, res, next) => {
  try {
    const { name, email, password, permissions = [] } = req.body;
    if (!email || !password || password.length < 8) return res.status(400).json({ message: 'Email and 8+ char password required' });
    const a = await Admin.create({ name, email, password: await bcrypt.hash(password, 12), role: 'admin', permissions: permissions.filter((p) => Admin.PERMS.includes(p)) });
    res.status(201).json(a);
  } catch (e) { next(e); }
});
router.patch('/admins/:id', can('admins'), async (req, res) => {
  const a = await Admin.findById(req.params.id);
  if (!a) return res.status(404).json({ message: 'Not found' });
  if (a.role === 'superadmin') return res.status(400).json({ message: 'Super admin cannot be modified here' });
  if (req.body.permissions) a.permissions = req.body.permissions.filter((p) => Admin.PERMS.includes(p));
  if (req.body.isActive !== undefined) a.isActive = !!req.body.isActive;
  await a.save(); res.json(a);
});

// ---- Customer detail ----
router.get('/customers/:id', can('customers'), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Not found' });
  const orders = await Order.find({ user: user._id }).sort('-createdAt');
  res.json({ user, orders, totalSpent: orders.filter((o) => o.paymentStatus === 'Paid').reduce((s, o) => s + o.total, 0) });
});

// ---- Invoice ----
router.get('/orders/:id/invoice', can('orders'), async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ message: 'Not found' });
  res.type('html').send(buildInvoice(o, await getSettings(), await User.findById(o.user)));
});

// ---- Reports ----
const range = (q) => {
  const f = {}; if (q.from) f.$gte = new Date(q.from); if (q.to) f.$lte = new Date(new Date(q.to).getTime() + 86400000 - 1);
  return Object.keys(f).length ? { createdAt: f } : {};
};
const FORMAT = { day: '%Y-%m-%d', week: '%G-W%V', month: '%Y-%m', year: '%Y' };

router.get('/reports', can('reports'), async (req, res) => {
  const dr = range(req.query);
  const paid = { ...dr, paymentStatus: 'Paid', status: { $nin: ['Cancelled', 'Returned/Refunded'] } };
  const fmt = FORMAT[req.query.period] || FORMAT.day;

  const [series, summary, byStatus, best, cats, payAgg, products] = await Promise.all([
    Order.aggregate([{ $match: paid }, { $group: { _id: { $dateToString: { format: fmt, date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Order.aggregate([{ $match: paid }, { $unwind: '$items' }, { $group: { _id: null, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } }, cost: { $sum: { $multiply: [{ $ifNull: ['$items.costPrice', 0] }, '$items.qty'] } }, units: { $sum: '$items.qty' } } }]),
    Order.aggregate([{ $match: dr }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    Order.aggregate([{ $match: paid }, { $unwind: '$items' }, { $group: { _id: '$items.name', units: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } }, { $sort: { units: -1 } }, { $limit: 10 }]),
    Order.aggregate([{ $match: paid }, { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'p' } },
      { $lookup: { from: 'categories', localField: 'p.category', foreignField: '_id', as: 'c' } },
      { $group: { _id: { $ifNull: [{ $arrayElemAt: ['$c.name', 0] }, 'Other / removed'] }, units: { $sum: '$items.qty' } } }, { $sort: { units: -1 } }]),
    Order.aggregate([{ $match: dr }, { $group: { _id: '$paymentStatus', n: { $sum: 1 }, amount: { $sum: '$total' } } }]),
    Product.find({ isDeleted: false }).select('name sku stock lowStockLevel sold'),
  ]);
  const s = summary[0] || { revenue: 0, cost: 0, units: 0 };
  const returned = await Order.aggregate([{ $match: { ...dr, status: 'Returned/Refunded' } }, { $unwind: '$items' }, { $group: { _id: null, units: { $sum: '$items.qty' } } }]);
  res.json({
    series, byStatus, best, categories: cats, payments: payAgg,
    summary: { revenue: s.revenue, estimatedCost: s.cost, estimatedProfit: s.revenue - s.cost, unitsSold: s.units, returnedUnits: returned[0]?.units || 0 },
    inventory: { totalProducts: products.length, currentStock: products.reduce((a, p) => a + p.stock, 0), lowStock: products.filter((p) => p.stock > 0 && p.stock <= p.lowStockLevel), outOfStock: products.filter((p) => p.stock === 0) },
  });
});

// CSV (opens in Excel)
const csv = (rows) => rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
router.get('/reports/export', can('reports'), async (req, res) => {
  const type = req.query.type; let rows;
  if (type === 'orders') {
    const os = await Order.find(range(req.query)).populate('user', 'name email').sort('-createdAt');
    rows = [['Order No', 'Date', 'Customer', 'Email', 'Items', 'Total', 'Payment', 'Status'], ...os.map((o) => [o.orderNo, o.createdAt.toISOString().slice(0, 10), o.user?.name, o.user?.email, o.items.map((i) => `${i.name} x${i.qty}`).join('; '), o.total, o.paymentStatus, o.status])];
  } else if (type === 'stock') {
    const ps = await Product.find({ isDeleted: false });
    rows = [['Name', 'SKU', 'Stock', 'Sold', 'Low alert', 'Max per customer', 'Selling price', 'Cost price'], ...ps.map((p) => [p.name, p.sku, p.stock, p.sold, p.lowStockLevel, p.maxPerCustomer, p.price, p.costPrice])];
  } else if (type === 'stock-history') {
    const hs = await StockHistory.find(range(req.query)).sort('-createdAt').limit(5000);
    rows = [['Date', 'Product', 'Previous', 'Updated', 'Change', 'By', 'Reason'], ...hs.map((h) => [h.createdAt.toISOString(), h.productName, h.previousStock, h.updatedStock, h.change, h.by, h.reason])];
  } else return res.status(400).json({ message: 'Unknown export type' });
  res.set({ 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename="${type}.csv"` }).send(csv(rows));
});

module.exports = router;
