const m = require('mongoose');
module.exports = m.model('Cart', new m.Schema({
  user: { type: m.Schema.Types.ObjectId, ref: 'User', unique: true },
  items: [{ product: { type: m.Schema.Types.ObjectId, ref: 'Product' }, qty: { type: Number, min: 1 } }],
}, { timestamps: true }));
