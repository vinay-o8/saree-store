import { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from 'recharts';
import api from '../../utils/api';
import { inr, download } from '../../utils/helpers';

export default function AdminReports() {
  const [f, setF] = useState({ period: 'day', from: '', to: '' }); const [r, setR] = useState(null);
  useEffect(() => { api.get('/admin/reports', { params: f }).then((x) => setR(x.data)); }, [f]);
  const exp = async (type) => download((await api.get('/admin/reports/export', { params: { type, from: f.from, to: f.to }, responseType: 'blob' })).data, `${type}.csv`);
  if (!r) return <p>Loading…</p>;
  const sm = r.summary; const st = Object.fromEntries(r.byStatus.map((x) => [x._id, x.n])); const pay = Object.fromEntries(r.payments.map((x) => [x._id, x]));
  const cards = [['Revenue', inr(sm.revenue)], ['Est. cost', inr(sm.estimatedCost)], ['Est. profit', inr(sm.estimatedProfit)], ['Sarees sold', sm.unitsSold], ['Returned units', sm.returnedUnits], ['Successful payments', pay.Paid?.n || 0], ['Pending payments', pay.Pending?.n || 0], ['Cancelled orders', st.Cancelled || 0], ['Products', r.inventory.totalProducts], ['Current stock', r.inventory.currentStock]];
  return (<>
    <div className="mb-3 flex flex-wrap items-center gap-2"><h1 className="mr-auto font-serif text-3xl text-maroon">Reports</h1>
      <select className="input w-auto" value={f.period} onChange={(e) => setF({ ...f, period: e.target.value })}><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option><option value="year">Yearly</option></select>
      <input className="input w-auto" type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /><input className="input w-auto" type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></div>
    <p className="mb-2 text-xs text-gray-500">Revenue = money from sales. Profit is only an estimate: revenue minus the cost prices you entered per product.</p>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{cards.map(([l, v]) => <div key={l} className="rounded-xl bg-white p-3 shadow"><p className="text-xs text-gray-500">{l}</p><p className="text-lg font-semibold text-maroon">{v}</p></div>)}</div>
    <div className="mt-4 h-64 rounded-xl bg-white p-3 shadow"><ResponsiveContainer><LineChart data={r.series}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="_id" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Line dataKey="revenue" stroke="#800020" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <div className="rounded-xl bg-white p-3 shadow"><h3 className="font-medium">Best-selling sarees</h3><div className="h-56"><ResponsiveContainer><BarChart data={r.best} layout="vertical"><XAxis type="number" fontSize={11} /><YAxis type="category" dataKey="_id" width={110} fontSize={10} /><Tooltip /><Bar dataKey="units" fill="#C9A24B" /></BarChart></ResponsiveContainer></div></div>
      <div className="rounded-xl bg-white p-3 shadow"><h3 className="font-medium">Popular categories (units)</h3>{r.categories.map((c) => <p key={c._id} className="flex justify-between text-sm"><span>{c._id}</span><b>{c.units}</b></p>)}
        <h3 className="mt-3 font-medium">Orders by status</h3>{r.byStatus.map((c) => <p key={c._id} className="flex justify-between text-sm"><span>{c._id}</span><b>{c.n}</b></p>)}</div>
      <div className="rounded-xl bg-white p-3 shadow"><h3 className="font-medium">Low stock</h3>{r.inventory.lowStock.map((p) => <p key={p._id} className="text-sm">{p.name} — {p.stock} left</p>) }{!r.inventory.lowStock.length && <p className="text-sm text-gray-500">None</p>}</div>
      <div className="rounded-xl bg-white p-3 shadow"><h3 className="font-medium">Out of stock</h3>{r.inventory.outOfStock.map((p) => <p key={p._id} className="text-sm">{p.name}</p>)}{!r.inventory.outOfStock.length && <p className="text-sm text-gray-500">None</p>}</div></div>
    <div className="mt-4 flex flex-wrap gap-2"><button className="btn" onClick={() => exp('orders')}>Export orders (CSV)</button><button className="btn" onClick={() => exp('stock')}>Export stock (CSV)</button><button className="btn" onClick={() => exp('stock-history')}>Export stock history (CSV)</button></div>
    <p className="mt-1 text-xs text-gray-500">CSV files open directly in Excel.</p>
  </>);
}
