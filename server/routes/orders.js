const router = require('express').Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const { protect } = require('../middleware/auth');
const { reserve, restore } = require('../utils/stock');

const { getSettings } = require('../utils/settings');
const buildInvoice = require('../utils/invoice');

// Client sends only [{productId, qty}] + address. Prices are always read from DB.
router.post('/', protect, async (req, res, next) => {
  const reserved = [];
  try {
    const { items, shippingAddress, couponCode, paymentMethod = 'ONLINE' } = req.body;
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Cart is empty' });
    const settings = await getSettings();
    if (paymentMethod === 'COD' && !settings.codEnabled) return res.status(400).json({ message: 'Cash on Delivery is not available' });
    if (!['ONLINE', 'COD'].includes(paymentMethod)) return res.status(400).json({ message: 'Invalid payment method' });
    const a = shippingAddress || {};
    if (!a.name || !a.mobile || !a.line1 || !a.city || !a.state || !/^\d{6}$/.test(String(a.pincode))) return res.status(400).json({ message: 'Complete shipping address required' });

    const lines = [];
    for (const it of items) {
      const qty = parseInt(it.qty, 10);
      const p = await Product.findOne({ _id: it.productId, isActive: true, isDeleted: false });
      if (!p) throw Object.assign(new Error('A product is no longer available'), { status: 400 });
      if (!(qty >= 1)) throw Object.assign(new Error('Invalid quantity'), { status: 400 });
      if (qty > p.maxPerCustomer) throw Object.assign(new Error(`Max ${p.maxPerCustomer} of "${p.name}" per order`), { status: 400 });
      lines.push({ p, qty });
    }

    for (const { p, qty } of lines) {
      const ok = await reserve(p._id, qty, req.user.email, 'Order reserved');
      if (!ok) throw Object.assign(new Error(`"${p.name}" is out of stock or has fewer than ${qty} left`), { status: 409 });
      reserved.push({ id: p._id, qty });
    }

    const subtotal = lines.reduce((s, { p, qty }) => s + p.price * qty, 0);
    let discount = 0, coupon = null;
    if (couponCode) {
      coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase(), isActive: true, expiresAt: { $gt: new Date() } });
      if (coupon && subtotal >= coupon.minOrder && (!coupon.usageLimit || coupon.used < coupon.usageLimit)) {
        discount = coupon.type === 'PERCENT' ? Math.round(subtotal * coupon.value / 100) : coupon.value;
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        discount = Math.min(discount, subtotal);
      } else coupon = null;
    }
    const deliveryCharge = subtotal - discount >= settings.freeDeliveryAbove ? 0 : settings.deliveryCharge;

    const order = await Order.create({
      orderNo: 'SR' + Date.now().toString(36).toUpperCase(),
      user: req.user._id,
      items: lines.map(({ p, qty }) => ({ product: p._id, name: p.name, sku: p.sku, image: p.images[0]?.url, price: p.price, costPrice: p.costPrice, qty })),
      shippingAddress, subtotal, discount, deliveryCharge, total: subtotal - discount + deliveryCharge,
      coupon: coupon?.code, paymentMethod, stockReserved: true,
      timeline: [{ status: 'Order Placed' }],
    });
    if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { used: 1 } });
    res.status(201).json(order);
  } catch (e) {
    for (const r of reserved) await restore(r.id, r.qty, 'system', 'Rollback failed order');
    next(e);
  }
});

router.get('/mine', protect, async (req, res) => res.json(await Order.find({ user: req.user._id }).sort('-createdAt')));

router.get('/:id/invoice', protect, async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!o) return res.status(404).json({ message: 'Not found' });
  res.type('html').send(buildInvoice(o, await getSettings(), req.user));
});

router.get('/:id', protect, async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id }); // ownership enforced
  o ? res.json(o) : res.status(404).json({ message: 'Not found' });
});

router.post('/:id/cancel', protect, async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!o) return res.status(404).json({ message: 'Not found' });
  if (!['Order Placed', 'Order Confirmed'].includes(o.status)) return res.status(400).json({ message: 'Order can no longer be cancelled' });
  if (o.stockReserved) for (const i of o.items) await restore(i.product, i.qty, req.user.email, `Cancelled ${o.orderNo}`);
  o.status = 'Cancelled'; o.stockReserved = false; o.timeline.push({ status: 'Cancelled' }); await o.save();
  res.json(o);
});

module.exports = router;
