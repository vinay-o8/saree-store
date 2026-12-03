require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./config/db');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(mongoSanitize());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));

app.get('/api/health', (_, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/admin', require('./routes/adminExtra'));
app.use('/api/customer', require('./routes/customer'));
app.use('/api/public', require('./routes/public'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// Free stock held by online orders left unpaid for 30+ minutes
const Order = require('./models/Order');
const { restore } = require('./utils/stock');
async function releaseStale() {
  const stale = await Order.find({ paymentMethod: 'ONLINE', paymentStatus: 'Pending', stockReserved: true, status: 'Order Placed', createdAt: { $lt: new Date(Date.now() - 30 * 60000) } });
  for (const o of stale) {
    for (const i of o.items) await restore(i.product, i.qty, 'system', `Unpaid timeout ${o.orderNo}`);
    o.stockReserved = false; o.paymentStatus = 'Failed'; o.status = 'Cancelled'; o.timeline.push({ status: 'Cancelled' }); await o.save();
  }
}

connectDB().then(() => {
  setInterval(() => releaseStale().catch(console.error), 5 * 60000);
  app.listen(process.env.PORT || 5000, () => console.log('API running'));
});
