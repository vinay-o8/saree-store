const m = require('mongoose');
module.exports = m.model('User', new m.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  mobile: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  emailVerified: { type: Boolean, default: false },
  verifyToken: String,
  resetToken: String,
  resetExpires: Date,
  isActive: { type: Boolean, default: true },
}, { timestamps: true }));
