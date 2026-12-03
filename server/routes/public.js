const router = require('express').Router();
const Category = require('../models/Category');
const Review = require('../models/Review');
const Message = require('../models/Message');
const { getSettings } = require('../utils/settings');
const { sendMail } = require('../utils/mail');

router.get('/settings', async (req, res) => {
  const s = await getSettings();
  const { businessName, logoUrl, phone, email, whatsapp, address, deliveryCharge, freeDeliveryAbove, codEnabled, returnPolicy, shippingPolicy, banners } = s;
  res.json({ businessName, logoUrl, phone, email, whatsapp, address, deliveryCharge, freeDeliveryAbove, codEnabled, returnPolicy, shippingPolicy, banners });
});
router.get('/categories', async (req, res) => res.json(await Category.find()));
router.get('/reviews/:productId', async (req, res) =>
  res.json(await Review.find({ product: req.params.productId }).populate('user', 'name').sort('-createdAt').limit(50)));
router.get('/testimonials', async (req, res) =>
  res.json(await Review.find({ rating: { $gte: 4 }, comment: { $ne: '' } }).populate('user', 'name').sort('-createdAt').limit(6)));

const clip = (s, n) => String(s || '').slice(0, n);
router.post('/contact', async (req, res) => {
  const { name, email, mobile, text, type = 'contact' } = req.body;
  if (!name || !email || !text) return res.status(400).json({ message: 'Name, email and message required' });
  await Message.create({ type: type === 'feedback' ? 'feedback' : 'contact', name: clip(name, 100), email: clip(email, 150), mobile: clip(mobile, 15), text: clip(text, 2000) });
  sendMail(process.env.ADMIN_EMAIL, `New ${type} message`, `<p>${clip(name, 100)} (${clip(email, 150)}): ${clip(text, 2000).replace(/</g, '&lt;')}</p>`);
  res.json({ message: 'Thanks! We will get back to you soon.' });
});
router.post('/newsletter', async (req, res) => {
  if (!/^\S+@\S+\.\S+$/.test(req.body.email || '')) return res.status(400).json({ message: 'Valid email required' });
  await Message.findOneAndUpdate({ type: 'newsletter', email: req.body.email.toLowerCase() }, { type: 'newsletter', email: req.body.email.toLowerCase() }, { upsert: true });
  res.json({ message: 'Subscribed!' });
});

module.exports = router;
