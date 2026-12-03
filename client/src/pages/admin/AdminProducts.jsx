import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { inr, errMsg } from '../../utils/helpers';

const blank = { name: '', description: '', category: '', fabric: 'Polyester', colour: '', design: '', mrp: '', price: '', costPrice: '', sku: '', stock: '', lowStockLevel: 3, maxPerCustomer: 2 };

function Form({ cats, init, onDone, onCancel }) {
  const [f, setF] = useState(init); const [files, setFiles] = useState([]); const [err, setErr] = useState(''); const edit = !!init._id;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    const fd = new FormData();
    ['name', 'description', 'category', 'fabric', 'colour', 'design', 'mrp', 'price', 'costPrice', 'sku', 'lowStockLevel', 'maxPerCustomer'].forEach((k) => fd.append(k, f[k] ?? ''));
    if (!edit) fd.append('stock', f.stock || 0);
    [...files].forEach((x) => fd.append('images', x));
    try { edit ? await api.put(`/admin/products/${init._id}`, fd) : await api.post('/admin/products', fd); onDone(); } catch (x) { setErr(errMsg(x)); }
  };
  const disc = f.mrp > 0 && f.price > 0 ? Math.round((1 - f.price / f.mrp) * 100) : 0;
  const L = ({ t, children }) => <label className="block text-sm"><span className="text-gray-600">{t}</span>{children}</label>;
  return (
    <form onSubmit={submit} className="mb-6 grid gap-3 rounded-xl bg-white p-4 shadow md:grid-cols-3">
      <h2 className="font-serif text-xl text-maroon md:col-span-3">{edit ? 'Edit product' : 'Add product'}</h2>
      <L t="Saree name"><input className="input" value={f.name} onChange={set('name')} required /></L>
      <L t="SKU / product code"><input className="input" value={f.sku} onChange={set('sku')} required /></L>
      <L t="Category"><select className="input" value={f.category?._id || f.category} onChange={set('category')} required><option value="">Select</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></L>
      <L t="Fabric"><select className="input" value={f.fabric} onChange={set('fabric')}><option>Polyester</option><option>Reshmi</option></select></L>
      <L t="Colour"><input className="input" value={f.colour} onChange={set('colour')} /></L>
      <L t="Design / pattern"><input className="input" value={f.design} onChange={set('design')} /></L>
      <L t="Original price (MRP)"><input className="input" type="number" min="0" value={f.mrp} onChange={set('mrp')} required /></L>
      <L t={`Selling price (${disc}% off)`}><input className="input" type="number" min="0" value={f.price} onChange={set('price')} required /></L>
      <L t="Cost price (for profit report)"><input className="input" type="number" min="0" value={f.costPrice} onChange={set('costPrice')} /></L>
      {!edit && <L t="Initial stock"><input className="input" type="number" min="0" value={f.stock} onChange={set('stock')} required /></L>}
      <L t="Low-stock alert level"><input className="input" type="number" min="0" value={f.lowStockLevel} onChange={set('lowStockLevel')} /></L>
      <L t="Max per customer / order"><input className="input" type="number" min="1" value={f.maxPerCustomer} onChange={set('maxPerCustomer')} /></L>
      <div className="md:col-span-3"><L t="Description"><textarea className="input" rows="3" value={f.description} onChange={set('description')} /></L></div>
      <div className="md:col-span-3"><L t={edit ? 'Add more images' : 'Images (multiple)'}><input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} /></L></div>
      {err && <p className="text-sm text-red-600 md:col-span-3">{err}</p>}
      <div className="flex gap-2 md:col-span-3"><button className="btn">{edit ? 'Save changes' : 'Add product'}</button><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

export default function AdminProducts() {
  const [list, setList] = useState([]); const [cats, setCats] = useState([]); const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [form, setForm] = useState(null);
  const load = () => api.get('/admin/products', { params: { q, category: cat } }).then((r) => setList(r.data));
  useEffect(() => { api.get('/public/categories').then((r) => setCats(r.data)); }, []);
  useEffect(() => { load(); }, [q, cat]);
  const act = async (fn) => { try { await fn(); load(); } catch (e) { alert(errMsg(e)); } };
  return (<>
    <div className="mb-4 flex flex-wrap items-center gap-2"><h1 className="mr-auto font-serif text-3xl text-maroon">Products</h1>
      <input className="input w-48" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
      <button className="btn" onClick={() => setForm(blank)}>+ Add product</button></div>
    {form && <Form cats={cats} init={form} onCancel={() => setForm(null)} onDone={() => { setForm(null); load(); }} />}
    <div className="overflow-x-auto rounded-xl bg-white shadow"><table className="w-full text-sm"><thead className="bg-blush text-left"><tr>{['Image', 'Name', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{list.map((p) => <tr key={p._id} className="border-t">
        <td className="p-2">{p.images[0] && <img src={p.images[0].url} alt="" className="h-12 w-10 rounded object-cover" />}</td>
        <td className="p-2">{p.name}<br /><span className="text-xs text-gray-500">{p.sku}</span></td><td className="p-2">{p.category?.name}</td><td className="p-2">{inr(p.price)}</td>
        <td className={`p-2 ${p.stock <= p.lowStockLevel ? 'font-semibold text-red-600' : ''}`}>{p.stock}</td>
        <td className="p-2">{p.isActive ? 'Active' : 'Inactive'}</td>
        <td className="space-x-2 p-2 whitespace-nowrap">
          <button className="text-maroon underline" onClick={() => setForm(p)}>Edit</button>
          <button className="underline" onClick={() => act(() => api.patch(`/admin/products/${p._id}/active`, { isActive: !p.isActive }))}>{p.isActive ? 'Remove' : 'Restore'}</button>
          <button className="text-red-600 underline" onClick={() => confirm(`Permanently delete "${p.name}"? Order history is kept.`) && act(() => api.delete(`/admin/products/${p._id}`))}>Delete</button></td></tr>)}</tbody></table></div>
  </>);
}
