const m = require('mongoose');
module.exports = m.model('Payment', new m.Schema({
  order: { type: m.Schema.Types.ObjectId, ref: 'Order' },
  user: { type: m.Schema.Types.ObjectId, ref: 'User' },
  razorpayOrderId: String, razorpayPaymentId: String, signature: String,
  amount: Number,
  status: { type: String, enum: ['Created', 'Success', 'Failed', 'Refunded'], default: 'Created' },
}, { timestamps: true }));
