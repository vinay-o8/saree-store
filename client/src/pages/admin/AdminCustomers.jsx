import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { inr } from '../../utils/helpers';
export default function AdminCustomers() {
  const [list, setList] = useState([]); const [q, setQ] = useState(''); const [d, setD] = useState(null);
  const load = () => api.get('/admin/customers', { params: { q } }).then((r) => setList(r.data));
  useEffect(() => { load(); }, [q]);
  return (<>
    <div className="mb-3 flex gap-2"><h1 className="mr-auto font-serif text-3xl text-maroon">Customers</h1><input className="input w-56" placeholder="Search name or mobile" value={q} onChange={(e) => setQ(e.target.value)} /></div>
    <div className="overflow-x-auto rounded-xl bg-white shadow"><table className="w-full text-sm"><thead className="bg-blush text-left"><tr>{['Name', 'Email', 'Mobile', 'Joined', 'Status', ''].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{list.map((u) => <tr key={u._id} className="border-t"><td className="p-2">{u.name}</td><td className="p-2">{u.email}</td><td className="p-2">{u.mobile}</td><td className="p-2">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td><td className="p-2">{u.isActive ? 'Active' : 'Deactivated'}</td>
        <td className="space-x-2 p-2"><button className="underline" onClick={async () => setD((await api.get(`/admin/customers/${u._id}`)).data)}>View</button><button className="text-maroon underline" onClick={async () => { await api.patch(`/admin/customers/${u._id}/active`, { isActive: !u.isActive }); load(); }}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div>
    {d && <div className="mt-4 rounded-xl bg-white p-4 shadow"><div className="flex"><h2 className="font-serif text-xl text-maroon">{d.user.name}</h2><button className="ml-auto" onClick={() => setD(null)}>✕</button></div>
      <p className="text-sm">{d.user.email} · {d.user.mobile} · Total spent {inr(d.totalSpent)} · {d.orders.length} orders</p>
      <ul className="mt-2 text-sm">{d.orders.map((o) => <li key={o._id}>{o.orderNo} · {new Date(o.createdAt).toLocaleDateString('en-IN')} · {inr(o.total)} · {o.status} — {o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</li>)}</ul></div>}
  </>);
}
