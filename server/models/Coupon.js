const m = require('mongoose');
module.exports = m.model('Coupon', new m.Schema({
  code: { type: String, unique: true, uppercase: true },
  type: { type: String, enum: ['PERCENT', 'FLAT'] },
  value: Number, minOrder: { type: Number, default: 0 }, maxDiscount: Number,
  expiresAt: Date, usageLimit: Number, used: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}));
