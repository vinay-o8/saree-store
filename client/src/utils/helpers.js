export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const errMsg = (e, d = 'Something went wrong') => e?.response?.data?.message || d;
export const stockLabel = (p) => p.stock <= 0 ? { t: 'Out of Stock', c: 'text-red-600' } : p.stock <= (p.lowStockLevel ?? 3) ? { t: `Only ${p.stock} Left`, c: 'text-orange-600' } : { t: 'In Stock', c: 'text-green-700' };
export const openHtml = (html) => { const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); } };
export const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); };
