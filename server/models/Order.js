const m = require('mongoose');
const STATUSES = ['Order Placed', 'Order Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned/Refunded'];
const s = new m.Schema({
  orderNo: { type: String, unique: true },
  user: { type: m.Schema.Types.ObjectId, ref: 'User', required: true },
  // Snapshots so history survives product deletion
  items: [{
    product: { type: m.Schema.Types.ObjectId, ref: 'Product' },
    name: String, sku: String, image: String, price: Number, costPrice: Number, qty: Number,
  }],
  shippingAddress: { name: String, mobile: String, line1: String, city: String, state: String, pincode: String },
  subtotal: Number, discount: Number, deliveryCharge: Number, total: Number,
  coupon: String,
  paymentMethod: { type: String, enum: ['ONLINE', 'COD'], default: 'ONLINE' },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed', 'Refunded'], default: 'Pending' },
  status: { type: String, enum: STATUSES, default: 'Order Placed' },
  stockReserved: { type: Boolean, default: false },
  timeline: [{ status: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true });
module.exports = m.model('Order', s);
module.exports.STATUSES = STATUSES;
