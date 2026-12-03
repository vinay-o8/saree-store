import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { errMsg } from '../../utils/helpers';

function Row({ p, reload }) {
  const [delta, setDelta] = useState(''); const [reason, setReason] = useState(''); const [lim, setLim] = useState({ maxPerCustomer: p.maxPerCustomer, lowStockLevel: p.lowStockLevel, maxStock: p.maxStock });
  const run = async (fn) => { try { await fn(); reload(); setDelta(''); setReason(''); } catch (e) { alert(errMsg(e)); } };
  return (<tr className="border-t align-top">
    <td className="p-2">{p.name}<br /><span className="text-xs text-gray-500">{p.sku}</span></td>
    <td className={`p-2 text-lg font-semibold ${p.stock === 0 ? 'text-red-600' : p.stock <= p.lowStockLevel ? 'text-orange-600' : ''}`}>{p.stock}</td><td className="p-2">{p.sold}</td>
    <td className="p-2"><div className="flex flex-wrap gap-1"><input className="input w-20" type="number" placeholder="+/-" value={delta} onChange={(e) => setDelta(e.target.value)} /><input className="input w-32" placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
      <button className="btn" onClick={() => run(() => api.post(`/admin/products/${p._id}/stock`, { delta: +delta, reason: reason || 'Manual update' }))}>Apply</button>
      <button className="btn-outline" onClick={() => run(() => api.post(`/admin/products/${p._id}/stock`, { set: +delta, reason: reason || 'Set stock' }))}>Set to</button></div></td>
    <td className="p-2"><div className="grid grid-cols-3 gap-1">{[['maxPerCustomer', 'Limit'], ['lowStockLevel', 'Alert'], ['maxStock', 'Max']].map(([k, l]) => <label key={k} className="text-xs">{l}<input className="input" type="number" value={lim[k]} onChange={(e) => setLim({ ...lim, [k]: e.target.value })} /></label>)}</div>
      <button className="btn-outline mt-1" onClick={() => run(() => api.put(`/admin/products/${p._id}`, lim))}>Save limits</button></td></tr>);
}

export default function AdminInventory() {
  const [list, setList] = useState([]); const [hist, setHist] = useState([]); const [pid, setPid] = useState('');
  const load = () => api.get('/admin/products').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  useEffect(() => { api.get('/admin/stock-history', { params: { product: pid || undefined } }).then((r) => setHist(r.data)); }, [pid, list]);
  return (<>
    <h1 className="mb-1 font-serif text-3xl text-maroon">Inventory & Stock Limits</h1>
    <p className="mb-4 text-sm text-gray-600">Stock = pieces available. Limit = max pieces one customer can buy per order. Alert = low-stock warning level.</p>
    <div className="overflow-x-auto rounded-xl bg-white shadow"><table className="w-full text-sm"><thead className="bg-blush text-left"><tr>{['Product', 'In stock', 'Sold', 'Change stock', 'Limits'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{list.map((p) => <Row key={p._id + p.stock + p.maxPerCustomer} p={p} reload={load} />)}</tbody></table></div>
    <div className="mt-6 flex items-center gap-2"><h2 className="font-serif text-2xl text-maroon">Stock history</h2>
      <select className="input w-auto" value={pid} onChange={(e) => setPid(e.target.value)}><option value="">All products</option>{list.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select></div>
    <div className="mt-2 overflow-x-auto rounded-xl bg-white shadow"><table className="w-full text-sm"><thead className="bg-blush text-left"><tr>{['Date', 'Product', 'Previous', 'Updated', 'Change', 'By', 'Reason'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{hist.map((h) => <tr key={h._id} className="border-t"><td className="p-2">{new Date(h.createdAt).toLocaleString('en-IN')}</td><td className="p-2">{h.productName}</td><td className="p-2">{h.previousStock}</td><td className="p-2">{h.updatedStock}</td><td className={`p-2 ${h.change < 0 ? 'text-red-600' : 'text-green-700'}`}>{h.change > 0 ? '+' : ''}{h.change}</td><td className="p-2">{h.by}</td><td className="p-2">{h.reason}</td></tr>)}</tbody></table></div>
  </>);
}
