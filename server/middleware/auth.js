const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

const getToken = (req) => (req.headers.authorization || '').replace('Bearer ', '');

exports.sign = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '7d' });

exports.protect = async (req, res, next) => {
  try {
    const d = jwt.verify(getToken(req), process.env.JWT_SECRET);
    if (d.role !== 'customer') return res.status(403).json({ message: 'Forbidden' });
    const user = await User.findById(d.id);
    if (!user || !user.isActive) return res.status(401).json({ message: 'Account unavailable' });
    req.user = user; next();
  } catch { res.status(401).json({ message: 'Not authenticated' }); }
};

exports.adminOnly = async (req, res, next) => {
  try {
    const d = jwt.verify(getToken(req), process.env.JWT_SECRET);
    if (!['admin', 'superadmin'].includes(d.role)) return res.status(403).json({ message: 'Admin access only' });
    const admin = await Admin.findById(d.id);
    if (!admin || !admin.isActive) return res.status(401).json({ message: 'Admin unavailable' });
    req.admin = admin; next();
  } catch { res.status(401).json({ message: 'Not authenticated' }); }
};

// usage: router.post('/x', can('products'), handler)
exports.can = (perm) => (req, res, next) =>
  req.admin.role === 'superadmin' || req.admin.permissions.includes(perm)
    ? next() : res.status(403).json({ message: `Missing permission: ${perm}` });
