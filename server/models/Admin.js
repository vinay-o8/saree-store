const m = require('mongoose');
const PERMS = ['products', 'inventory', 'orders', 'customers', 'reports', 'settings', 'admins'];
const s = new m.Schema({
  name: String,
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['superadmin', 'admin'], default: 'admin' },
  permissions: [{ type: String, enum: PERMS }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = m.model('Admin', s);
module.exports.PERMS = PERMS;
