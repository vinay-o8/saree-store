const m = require('mongoose');
module.exports = m.model('Message', new m.Schema({
  type: { type: String, enum: ['contact', 'feedback', 'newsletter'] },
  name: String, email: String, mobile: String, text: String,
}, { timestamps: true }));
