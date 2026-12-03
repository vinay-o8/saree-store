const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Address = require('../models/Address');
const Wishlist = require('../models/Wishlist');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { protect } = require('../middleware/auth');

router.use(protect); // everything here is scoped to req.user

router.get('/profile', (req, res) => res.json(req.user));
router.put('/profile', async (req, res, next) => {
  try {
    const { name, mobile } = req.body;
    if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Invalid mobile' });
    if (mobile && await User.findOne({ mobile, _id: { $ne: req.user._id } })) return res.status(409).json({ message: 'Mobile already in use' });
    if (name) req.user.name = String(name).trim();
    if (mobile) req.user.mobile = mobile;
    await req.user.save(); res.json(req.user);
  } catch (e) { next(e); }
});
router.put('/password', async (req, res) => {
  const { current, password } = req.body;
  const u = await User.findById(req.user._id).select('+password');
  if (!password || password.length < 8) return res.status(400).json({ message: 'Password min 8 characters' });
  if (!(await bcrypt.compare(current || '', u.password))) return res.status(400).json({ message: 'Current password incorrect' });
  u.password = await bcrypt.hash(password, 12); await u.save(); res.json({ message: 'Password changed' });
});

// Addresses
const addrFields = ({ name, mobile, line1, city, state, pincode, isDefault }) => ({ name, mobile, line1, city, state, pincode, isDefault: !!isDefault });
router.get('/addresses', async (req, res) => res.json(await Address.find({ user: req.user._id })));
router.post('/addresses', async (req, res) => {
  const d = addrFields(req.body);
  if (d.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  res.status(201).json(await Address.create({ ...d, user: req.user._id }));
});
router.put('/addresses/:id', async (req, res) => {
  const d = addrFields(req.body);
  if (d.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const a = await Address.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, d, { new: true });
  a ? res.json(a) : res.status(404).json({ message: 'Not found' });
});
router.delete('/addresses/:id', async (req, res) => { await Address.deleteOne({ _id: req.params.id, user: req.user._id }); res.json({ message: 'Deleted' }); });

// Wishlist
router.get('/wishlist', async (req, res) => {
  const w = await Wishlist.findOne({ user: req.user._id }).populate({ path: 'products', match: { isActive: true, isDeleted: false }, select: '-costPrice' });
  res.json(w?.products || []);
});
router.post('/wishlist/:productId', async (req, res) => {
  const w = await Wishlist.findOneAndUpdate({ user: req.user._id }, { $setOnInsert: { user: req.user._id } }, { upsert: true, new: true });
  const id = req.params.productId;
  const has = w.products.some((p) => String(p) === id);
  w.products = has ? w.products.filter((p) => String(p) !== id) : [...w.products, id];
  await w.save(); res.json({ wishlisted: !has, ids: w.products });
});
router.get('/wishlist-ids', async (req, res) => res.json((await Wishlist.findOne({ user: req.user._id }))?.products || []));

// Reviews: only buyers of a delivered order can review
router.post('/reviews', async (req, res) => {
  const { productId, rating, comment } = req.body;
  const r = parseInt(rating, 10);
  if (!(r >= 1 && r <= 5)) return res.status(400).json({ message: 'Rating 1-5 required' });
  const bought = await Order.exists({ user: req.user._id, status: 'Delivered', 'items.product': productId });
  if (!bought) return res.status(403).json({ message: 'You can review products after delivery' });
  await Review.findOneAndUpdate({ product: productId, user: req.user._id }, { rating: r, comment: String(comment || '').slice(0, 1000) }, { upsert: true });
  const agg = await Review.aggregate([{ $match: { product: new (require('mongoose').Types.ObjectId)(productId) } }, { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } }]);
  await Product.findByIdAndUpdate(productId, { ratingAvg: +(agg[0]?.avg || 0).toFixed(1), ratingCount: agg[0]?.n || 0 });
  res.json({ message: 'Review saved' });
});

// Coupon preview (final discount is recomputed when the order is created)
router.post('/coupon', async (req, res) => {
  const { code, subtotal } = req.body;
  const c = await Coupon.findOne({ code: String(code || '').toUpperCase(), isActive: true, expiresAt: { $gt: new Date() } });
  if (!c || subtotal < c.minOrder || (c.usageLimit && c.used >= c.usageLimit)) return res.status(400).json({ message: 'Coupon not valid' });
  let d = c.type === 'PERCENT' ? Math.round(subtotal * c.value / 100) : c.value;
  if (c.maxDiscount) d = Math.min(d, c.maxDiscount);
  res.json({ code: c.code, discount: Math.min(d, subtotal) });
});

module.exports = router;
