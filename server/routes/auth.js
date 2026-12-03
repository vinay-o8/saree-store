const router = require('express').Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Admin = require('../models/Admin');
const { sign, protect } = require('../middleware/auth');
const { sendMail } = require('../utils/mail');

const check = (req, res, next) => {
  const e = validationResult(req);
  return e.isEmpty() ? next() : res.status(400).json({ message: e.array()[0].msg });
};

router.post('/register',
  body('name').trim().notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit mobile required'),
  body('password').isLength({ min: 8 }).withMessage('Password min 8 characters'),
  check,
  async (req, res, next) => {
    try {
      const { name, email, mobile, password } = req.body;
      if (await User.findOne({ $or: [{ email: email.toLowerCase() }, { mobile }] })) return res.status(409).json({ message: 'Email or mobile already registered' });
      const verifyToken = crypto.randomBytes(24).toString('hex');
      await User.create({ name, email, mobile, password: await bcrypt.hash(password, 12), verifyToken });
      sendMail(email, 'Verify your email', `<a href="${process.env.CLIENT_URL}/verify/${verifyToken}">Verify email</a>`);
      res.status(201).json({ message: 'Registered. Please verify your email.' });
    } catch (e) { next(e); }
  });

router.get('/verify/:token', async (req, res) => {
  const u = await User.findOneAndUpdate({ verifyToken: req.params.token }, { emailVerified: true, $unset: { verifyToken: 1 } });
  u ? res.json({ message: 'Email verified' }) : res.status(400).json({ message: 'Invalid link' });
});

router.post('/login', body('identifier').notEmpty(), body('password').notEmpty(), check, async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const u = await User.findOne({ $or: [{ email: String(identifier).toLowerCase() }, { mobile: String(identifier) }] }).select('+password');
    if (!u || !(await bcrypt.compare(password, u.password))) return res.status(401).json({ message: 'Invalid credentials' });
    if (!u.isActive) return res.status(403).json({ message: 'Account deactivated' });
    res.json({ token: sign(u._id, 'customer'), user: { id: u._id, name: u.name, email: u.email, emailVerified: u.emailVerified } });
  } catch (e) { next(e); }
});

router.post('/forgot', body('email').isEmail(), check, async (req, res) => {
  const u = await User.findOne({ email: req.body.email.toLowerCase() });
  if (u) {
    u.resetToken = crypto.randomBytes(24).toString('hex');
    u.resetExpires = Date.now() + 3600e3; await u.save();
    sendMail(u.email, 'Reset password', `<a href="${process.env.CLIENT_URL}/reset/${u.resetToken}">Reset password</a> (valid 1 hour)`);
  }
  res.json({ message: 'If that email exists, a reset link was sent.' });
});

router.post('/reset/:token', body('password').isLength({ min: 8 }), check, async (req, res) => {
  const u = await User.findOne({ resetToken: req.params.token, resetExpires: { $gt: Date.now() } });
  if (!u) return res.status(400).json({ message: 'Link expired' });
  u.password = await bcrypt.hash(req.body.password, 12);
  u.resetToken = undefined; u.resetExpires = undefined; await u.save();
  res.json({ message: 'Password updated' });
});

router.get('/me', protect, (req, res) => res.json(req.user));

// Separate admin login
router.post('/admin/login', body('email').isEmail(), body('password').notEmpty(), check, async (req, res, next) => {
  try {
    const a = await Admin.findOne({ email: req.body.email.toLowerCase() }).select('+password');
    if (!a || !a.isActive || !(await bcrypt.compare(req.body.password, a.password))) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ token: sign(a._id, a.role), admin: { id: a._id, name: a.name, role: a.role, permissions: a.permissions } });
  } catch (e) { next(e); }
});

module.exports = router;
