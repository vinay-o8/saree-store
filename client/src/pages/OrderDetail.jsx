import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { inr, errMsg, openHtml } from '../utils/helpers';

const FLOW = ['Order Placed', 'Order Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

function ReviewForm({ item }) {
  const [r, setR] = useState(5); const [c, setC] = useState(''); const [m, setM] = useState('');
  return <form className="mt-2 flex flex-wrap gap-2" onSubmit={async (e) => { e.preventDefault(); try { await api.post('/customer/reviews', { productId: item.product, rating: r, comment: c }); setM('Thanks for your review!'); } catch (x) { setM(errMsg(x)); } }}>
    <select className="input w-auto" value={r} onChange={(e) => setR(e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select>
    <input className="input flex-1" placeholder="Write a review" value={c} onChange={(e) => setC(e.target.value)} /><button className="btn">Submit</button>{m && <p className="w-full text-sm">{m}</p>}</form>;
}

export default function OrderDetail() {
  const { id } = useParams(); const [o, setO] = useState(null); const [msg, setMsg] = useState('');
  const load = () => api.get(`/orders/${id}`).then((r) => setO(r.data)).catch(() => setO(false));
  useEffect(() => { load(); }, [id]);
  if (o === false) return <p className="p-8">Order not found.</p>; if (!o) return <p className="p-8">Loading…</p>;
  const cancelled = ['Cancelled', 'Returned/Refunded'].includes(o.status); const idx = FLOW.indexOf(o.status);
  const canCancel = ['Order Placed', 'Order Confirmed'].includes(o.status);
  return (<main className="mx-auto max-w-3xl px-4 py-6">
    <h1 className="font-serif text-3xl text-maroon">Order {o.orderNo}</h1>
    <p className="text-sm text-gray-500">Placed {new Date(o.createdAt).toLocaleString('en-IN')} · Payment: {o.paymentMethod} ({o.paymentStatus})</p>
    {cancelled ? <p className="mt-3 rounded bg-red-50 p-3 text-red-700">{o.status}</p> :
      <ol className="my-4 grid grid-cols-3 gap-2 text-xs md:grid-cols-6">{FLOW.map((s, i) => <li key={s} className={`rounded p-2 text-center ${i <= idx ? 'bg-maroon text-white' : 'bg-gray-200'}`}>{s}</li>)}</ol>}
    <div className="space-y-2">{o.items.map((i) => <div key={i.sku} className="rounded-lg bg-white p-3 shadow-sm"><div className="flex gap-3">{i.image && <img src={i.image} alt="" className="h-16 w-12 rounded object-cover" />}<div className="flex-1"><b>{i.name}</b><p className="text-sm">{i.qty} × {inr(i.price)}</p></div></div>{o.status === 'Delivered' && <ReviewForm item={i} />}</div>)}</div>
    <div className="mt-3 rounded-lg bg-white p-3 text-sm shadow-sm"><p>Subtotal {inr(o.subtotal)} · Discount -{inr(o.discount)} · Delivery {inr(o.deliveryCharge)}</p><p className="text-lg font-semibold">Total {inr(o.total)}</p>
      <p className="mt-2">Ship to: {o.shippingAddress?.name}, {o.shippingAddress?.line1}, {o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.pincode}</p></div>
    <div className="mt-3 flex gap-2"><button className="btn-outline" onClick={async () => openHtml((await api.get(`/orders/${id}/invoice`, { responseType: 'text' })).data)}>Invoice</button>
      {canCancel && <button className="btn" onClick={async () => { if (confirm('Cancel this order?')) { try { await api.post(`/orders/${id}/cancel`); load(); } catch (e) { setMsg(errMsg(e)); } } }}>Cancel order</button>}</div>
    {msg && <p className="mt-2 text-red-600">{msg}</p>}
  </main>);
}
