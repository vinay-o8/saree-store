const m = require('mongoose');
module.exports = m.model('StockHistory', new m.Schema({
  product: { type: m.Schema.Types.ObjectId, ref: 'Product' },
  productName: String,
  previousStock: Number,
  updatedStock: Number,
  change: Number,
  reason: String,
  by: String, // admin email or 'system'
}, { timestamps: true }));
