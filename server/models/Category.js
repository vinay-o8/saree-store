const m = require('mongoose');
module.exports = m.model('Category', new m.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
}));
