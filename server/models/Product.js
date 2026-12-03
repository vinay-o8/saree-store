const m = require('mongoose');
const s = new m.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, index: true },
  sku: { type: String, required: true, unique: true },
  description: String,
  category: { type: m.Schema.Types.ObjectId, ref: 'Category', required: true },
  fabric: { type: String, enum: ['Polyester', 'Reshmi'], required: true },
  colour: String,
  design: String,
  images: [{ url: String, publicId: String }],
  mrp: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  costPrice: { type: Number, default: 0, min: 0 },          // for profit reports (admin only)
  stock: { type: Number, default: 0, min: 0 },              // never negative
  maxStock: { type: Number, default: 0 },
  sold: { type: Number, default: 0 },
  lowStockLevel: { type: Number, default: 3 },
  maxPerCustomer: { type: Number, default: 2, min: 1 },     // purchase limit per order
  isActive: { type: Boolean, default: true },               // deactivate = hide, keep data
  isDeleted: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: true },
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
}, { timestamps: true });
s.virtual('discountPercent').get(function () {
  return this.mrp > 0 ? Math.round(((this.mrp - this.price) / this.mrp) * 100) : 0;
});
s.set('toJSON', { virtuals: true });
module.exports = m.model('Product', s);
