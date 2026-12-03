const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const { sendMail } = require('./mail');

// Atomic take: succeeds only if stock >= qty, so no overselling and no negatives.
exports.reserve = async (productId, qty, by = 'system', reason = 'Order') => {
  const p = await Product.findOneAndUpdate(
    { _id: productId, isActive: true, isDeleted: false, stock: { $gte: qty } },
    { $inc: { stock: -qty, sold: qty } },
    { new: true }
  );
  if (p) await StockHistory.create({ product: p._id, productName: p.name, previousStock: p.stock + qty, updatedStock: p.stock, change: -qty, by, reason });
  if (p && p.stock <= p.lowStockLevel) sendMail(process.env.ADMIN_EMAIL, `Low stock: ${p.name}`, `<p>${p.name} (${p.sku}) has only ${p.stock} left.</p>`);
  return p;
};

exports.restore = async (productId, qty, by = 'system', reason = 'Restore') => {
  const p = await Product.findByIdAndUpdate(productId, { $inc: { stock: qty, sold: -qty } }, { new: true });
  if (p) await StockHistory.create({ product: p._id, productName: p.name, previousStock: p.stock - qty, updatedStock: p.stock, change: qty, by, reason });
  return p;
};

// Admin manual change: delta (+/-) or absolute set. Rejects negatives.
exports.adjust = async (productId, { delta, set, reason, by }) => {
  const cur = await Product.findById(productId);
  if (!cur) throw Object.assign(new Error('Product not found'), { status: 404 });
  const prev = cur.stock;
  const next = set !== undefined ? Number(set) : prev + Number(delta);
  if (!Number.isInteger(next) || next < 0) throw Object.assign(new Error('Stock cannot be negative'), { status: 400 });
  cur.stock = next; await cur.save();
  await StockHistory.create({ product: cur._id, productName: cur.name, previousStock: prev, updatedStock: next, change: next - prev, by, reason });
  return cur;
};
