require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Product = require('../models/Product');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Admin.deleteMany({ email: process.env.ADMIN_EMAIL.toLowerCase() });
  await Admin.create({ name: 'Owner', email: process.env.ADMIN_EMAIL, password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: 'superadmin' });

  const cats = {};
  for (const [name, slug] of [['Polyester Sarees', 'polyester'], ['Reshmi Sarees', 'reshmi']])
    cats[slug] = await Category.findOneAndUpdate({ slug }, { name, slug }, { upsert: true, new: true });

  const img = (t) => [{ url: `https://placehold.co/600x800/800020/F5E6C8?text=${encodeURIComponent(t)}`, publicId: '' }];
  const samples = [
    ['Red Polyester Saree', 'polyester', 'Polyester', 'Red', 'Floral', 1499, 999, 10, 3],
    ['Pink Polyester Saree', 'polyester', 'Polyester', 'Pink', 'Printed', 1299, 899, 15, 3],
    ['Blue Reshmi Saree', 'reshmi', 'Reshmi', 'Blue', 'Zari Border', 3499, 2799, 5, 2],
    ['Green Reshmi Silk Saree', 'reshmi', 'Reshmi', 'Green', 'Temple Border', 4299, 3499, 20, 5],
  ];
  for (const [name, c, fabric, colour, design, mrp, price, stock, maxPerCustomer] of samples) {
    const sku = name.replace(/\W+/g, '-').toUpperCase();
    await Product.findOneAndUpdate({ sku }, {
      name, slug: sku.toLowerCase(), sku, category: cats[c]._id, fabric, colour, design, mrp, price,
      costPrice: Math.round(price * 0.6), stock, maxStock: stock, maxPerCustomer, images: img(name),
      description: `Elegant ${colour.toLowerCase()} ${fabric.toLowerCase()} saree with ${design.toLowerCase()} design.`,
    }, { upsert: true });
  }
  console.log('Seeded. Admin:', process.env.ADMIN_EMAIL);
  process.exit(0);
})();
