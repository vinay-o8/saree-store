import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { inr, errMsg, openHtml } from '../../utils/helpers';
const STATUSES = ['Order Placed', 'Order Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned/Refunded'];

export default function AdminOrders() {
  const [os, setOs] = useState([]); const [f, setF] = useState({ q: '', status: '', from: '', to: '' }); const [open, setOpen] = useState(null);
  const load = () => api.get('/admin/orders', { params: f }).then((r) => setOs(r.data));
  useEffect(() => { load(); }, [f]);
  const setStatus = async (o, status) => { if (['Cancelled', 'Returned/Refunded'].includes(status) && !confirm(`Mark ${o.orderNo} as ${status}? Stock will be restored.`)) return; try { await api.patch(`/admin/orders/${o._id}/status`, { status }); load(); } catch (e) { alert(errMsg(e)); } };
  return (<>
    <h1 className="mb-3 font-serif text-3xl text-maroon">Orders</h1>
    <div className="mb-3 flex flex-wrap gap-2"><input className="input w-40" placeholder="Order ID" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
      <select className="input w-auto" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      <input className="input w-auto" type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /><input className="input w-auto" type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></div>
    <div className="space-y-2">{os.map((o) => <div key={o._id} className="rounded-xl bg-white p-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2"><button className="font-semibold text-maroon underline" onClick={() => setOpen(open === o._id ? null : o._id)}>{o.orderNo}</button>
        <span className="text-sm">{o.user?.name} · {new Date(o.createdAt).toLocaleDateString('en-IN')} · {inr(o.total)} · {o.paymentMethod}/{o.paymentStatus}</span>
        <select className="input ml-auto w-auto" value={o.status} onChange={(e) => setStatus(o, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
      {open === o._id && <div className="mt-2 border-t pt-2 text-sm"><p>{o.user?.name} · {o.user?.email} · {o.user?.mobile}</p>
        <p>Ship to: {o.shippingAddress?.name}, {o.shippingAddress?.line1}, {o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.pincode} · {o.shippingAddress?.mobile}</p>
        <ul className="my-1 list-disc pl-5">{o.items.map((i) => <li key={i.sku}>{i.name} ({i.sku}) × {i.qty} – {inr(i.price * i.qty)}</li>)}</ul>
        <button className="btn-outline" onClick={async () => openHtml((await api.get(`/admin/orders/${o._id}/invoice`, { responseType: 'text' })).data)}>Invoice</button></div>}
    </div>)}{!os.length && <p>No orders found.</p>}</div>
  </>);
}
