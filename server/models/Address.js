const m = require('mongoose');
module.exports = m.model('Address', new m.Schema({
  user: { type: m.Schema.Types.ObjectId, ref: 'User', index: true },
  name: String, mobile: String, line1: String, city: String, state: String, pincode: String,
  isDefault: Boolean,
}));
