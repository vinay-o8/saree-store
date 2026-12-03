const m = require('mongoose');
module.exports = m.model('Review', new m.Schema({
  product: { type: m.Schema.Types.ObjectId, ref: 'Product', index: true },
  user: { type: m.Schema.Types.ObjectId, ref: 'User' },
  rating: { type: Number, min: 1, max: 5 }, comment: String,
}, { timestamps: true }));
