const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
module.exports = (o, s, user) => `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(o.orderNo)}</title>
<style>body{font-family:Arial,sans-serif;max-width:720px;margin:24px auto;color:#222}h1{color:#800020}table{width:100%;border-collapse:collapse;margin-top:12px}
th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left}td.r,th.r{text-align:right}.tot td{border:0}</style></head><body>
<h1>${esc(s.businessName)}</h1><p>${esc(s.address)}<br>${esc(s.phone)} ${esc(s.email)}</p>
<h2>Invoice ${esc(o.orderNo)}</h2>
<p>Date: ${new Date(o.createdAt).toLocaleDateString('en-IN')}<br>Customer: ${esc(user?.name)} (${esc(user?.email)})<br>
Ship to: ${esc(o.shippingAddress?.name)}, ${esc(o.shippingAddress?.line1)}, ${esc(o.shippingAddress?.city)}, ${esc(o.shippingAddress?.state)} - ${esc(o.shippingAddress?.pincode)}<br>
Payment: ${esc(o.paymentMethod)} (${esc(o.paymentStatus)})</p>
<table><tr><th>Item</th><th>SKU</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr>
${o.items.map((i) => `<tr><td>${esc(i.name)}</td><td>${esc(i.sku)}</td><td class="r">${i.qty}</td><td class="r">₹${i.price}</td><td class="r">₹${i.price * i.qty}</td></tr>`).join('')}
<tr class="tot"><td colspan="4" class="r">Subtotal</td><td class="r">₹${o.subtotal}</td></tr>
<tr class="tot"><td colspan="4" class="r">Discount ${esc(o.coupon || '')}</td><td class="r">-₹${o.discount}</td></tr>
<tr class="tot"><td colspan="4" class="r">Delivery</td><td class="r">₹${o.deliveryCharge}</td></tr>
<tr class="tot"><td colspan="4" class="r"><b>Total</b></td><td class="r"><b>₹${o.total}</b></td></tr></table>
<p style="margin-top:24px"><button onclick="window.print()">Print / Save as PDF</button></p></body></html>`;
