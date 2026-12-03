const router = require('express').Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const { protect } = require('../middleware/auth');
const { restore } = require('../utils/stock');
const { sendMail } = require('../utils/mail');

const rzp = () => new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });

router.post('/create', protect, async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.body.orderId, user: req.user._id, paymentStatus: 'Pending' });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const r = await rzp().orders.create({ amount: Math.round(order.total * 100), currency: 'INR', receipt: order.orderNo });
    await Payment.create({ order: order._id, user: req.user._id, razorpayOrderId: r.id, amount: order.total });
    res.json({ razorpayOrderId: r.id, amount: r.amount, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) { next(e); }
});

// Backend verification of Razorpay signature
router.post('/verify', protect, async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const pay = await Payment.findOne({ razorpayOrderId: razorpay_order_id, user: req.user._id });
    if (!pay) return res.status(404).json({ message: 'Payment not found' });
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    const order = await Order.findById(pay.order);
    if (expected !== razorpay_signature) {
      pay.status = 'Failed'; await pay.save();
      order.paymentStatus = 'Failed';
      if (order.stockReserved) { for (const i of order.items) await restore(i.product, i.qty, 'system', `Payment failed ${order.orderNo}`); order.stockReserved = false; }
      await order.save();
      return res.status(400).json({ message: 'Payment verification failed' });
    }
    Object.assign(pay, { status: 'Success', razorpayPaymentId: razorpay_payment_id, signature: razorpay_signature }); await pay.save();
    order.paymentStatus = 'Paid'; order.status = 'Order Confirmed'; order.timeline.push({ status: 'Order Confirmed' }); await order.save();
    sendMail(req.user.email, `Order ${order.orderNo} confirmed`, `<p>Thanks! Total ₹${order.total}</p>`);
    res.json({ message: 'Payment successful', order });
  } catch (e) { next(e); }
});

module.exports = router;
