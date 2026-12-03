// Public storefront API: only active, non-deleted products; costPrice never exposed
const router = require('express').Router();
const Product = require('../models/Product');
const safe = (s) => String(s).replace(/[^\w ]/g, '');

router.get('/', async (req, res, next) => {
  try {
    const { fabric, colour, design, minPrice, maxPrice, inStock, discounted, q, sort, category, page = 1, limit = 12 } = req.query;
    const f = { isActive: true, isDeleted: false };
    if (fabric) f.fabric = fabric;
    if (colour) f.colour = new RegExp(`^${safe(colour)}$`, 'i');
    if (design) f.design = new RegExp(safe(design), 'i');
    if (category) f.category = category;
    if (minPrice || maxPrice) f.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
    if (inStock === 'true') f.stock = { $gt: 0 };
    if (discounted === 'true') f.$expr = { $lt: ['$price', '$mrp'] };
    if (q) f.name = new RegExp(safe(q), 'i');
    const sorts = { 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, newest: { createdAt: -1 }, best: { sold: -1 } };
    const items = await Product.find(f).select('-costPrice').sort(sorts[sort] || { createdAt: -1 })
      .skip((page - 1) * limit).limit(+limit).populate('category', 'name slug');
    res.json({ items, total: await Product.countDocuments(f) });
  } catch (e) { next(e); }
});

router.get('/facets/all', async (req, res) => {
  const base = { isActive: true, isDeleted: false };
  res.json({ colours: await Product.distinct('colour', base), designs: await Product.distinct('design', base) });
});

router.get('/:slug', async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug, isActive: true, isDeleted: false }).select('-costPrice').populate('category', 'name slug');
  p ? res.json(p) : res.status(404).json({ message: 'Not found' });
});

module.exports = router;
