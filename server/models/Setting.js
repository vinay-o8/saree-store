const m = require('mongoose');
module.exports = m.model('Setting', new m.Schema({
  key: { type: String, default: 'main', unique: true },
  businessName: { type: String, default: 'Saree Store' },
  logoUrl: String,
  phone: { type: String, default: '' }, email: { type: String, default: '' },
  whatsapp: { type: String, default: '' },               // digits with country code e.g. 919876543210
  address: { type: String, default: '' },
  deliveryCharge: { type: Number, default: 80 },
  freeDeliveryAbove: { type: Number, default: 2000 },
  codEnabled: { type: Boolean, default: true },
  returnPolicy: { type: String, default: 'Returns are accepted within 7 days of delivery for unused sarees in original packaging.' },
  shippingPolicy: { type: String, default: 'Orders are dispatched within 2 business days. Delivery takes 4-7 days across India.' },
  banners: [{ imageUrl: String, title: String, link: String }],
  notificationsEnabled: { type: Boolean, default: true },
}, { timestamps: true }));
