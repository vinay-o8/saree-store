const m = require('mongoose');
module.exports = m.model('Wishlist', new m.Schema({
  user: { type: m.Schema.Types.ObjectId, ref: 'User', unique: true },
  products: [{ type: m.Schema.Types.ObjectId, ref: 'Product' }],
}));
