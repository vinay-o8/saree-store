import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import api from '../../utils/api';
import { inr } from '../../utils/helpers';
export default function Dashboard() {
  const [s, setS] = useState(null); const [r, setR] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((x) => setS(x.data)).catch(() => setS({})); api.get('/admin/reports', { params: { period: 'month' } }).then((x) => setR(x.data)).catch(() => {}); }, []);
  if (!s) return <p>Loading…</p>;
  const cards = [['Total revenue', inr(s.revenue)], ['Orders', s.orders], ['Customers', s.customers], ['Products', s.products], ['Pending orders', s.pending], ['Completed', s.completed], ['Cancelled', s.cancelled], ['Stock units', s.totalStock], ['Low-stock products', s.lowStock]];
  return (<>
    <h1 className="mb-4 font-serif text-3xl text-maroon">Sales Overview</h1>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{cards.map(([l, v]) => <div key={l} className="rounded-xl bg-white p-4 shadow"><p className="text-sm text-gray-500">{l}</p><p className="text-2xl font-semibold text-maroon">{v ?? 0}</p></div>)}</div>
    {r && <div className="mt-4 h-64 rounded-xl bg-white p-3 shadow"><p className="mb-1 text-sm font-medium">Monthly revenue</p><ResponsiveContainer><BarChart data={r.series}><XAxis dataKey="_id" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Bar dataKey="revenue" fill="#800020" /></BarChart></ResponsiveContainer></div>}
  </>);
}
