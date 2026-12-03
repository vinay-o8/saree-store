import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { inr, errMsg } from '../utils/helpers';

const loadRzp = () => new Promise((ok) => {
  if (window.Razorpay) return ok(true);
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = () => ok(true); s.onerror = () => ok(false); document.body.appendChild(s);
});
const blank = { name: '', mobile: '', line1: '', city: '', state: '', pincode: '' };

export default function Checkout() {
  const nav = useNavigate(); const { items, subtotal, clear, settings: s } = useCart();
  const [addrs, setAddrs] = useState([]); const [a, setA] = useState(blank); const [save, setSave] = useState(false);
  const [code, setCode] = useState(''); const [coupon, setCoupon] = useState(null); const [method, setMethod] = useState('ONLINE'); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/customer/addresses').then((r) => { setAddrs(r.data); const d = r.data.find((x) => x.isDefault) || r.data[0]; if (d) setA(d); }); }, []);
  if (!items.length) { return <main className="p-8">Your cart is empty.</main>; }
  const discount = coupon?.discount || 0;
  const delivery = subtotal - discount >= (s.freeDeliveryAbove ?? 2000) ? 0 : (s.deliveryCharge ?? 80);
  const total = subtotal - discount + delivery;

  const applyCoupon = async () => { try { setCoupon((await api.post('/customer/coupon', { code, subtotal })).data); setErr(''); } catch (e) { setCoupon(null); setErr(errMsg(e)); } };

  const place = async () => {
    setErr(''); setBusy(true);
    try {
      const { data: order } = await api.post('/orders', { items: items.map((i) => ({ productId: i.product._id, qty: i.qty })), shippingAddress: { name: a.name, mobile: a.mobile, line1: a.line1, city: a.city, state: a.state, pincode: a.pincode }, couponCode: coupon?.code, paymentMethod: method });
      if (save) api.post('/customer/addresses', { ...a, isDefault: !addrs.length }).catch(() => {});
      if (method === 'COD') { clear(); return nav(`/orders/${order._id}`); }
      if (!(await loadRzp())) throw new Error('Could not load payment gateway');
      const { data: pay } = await api.post('/payments/create', { orderId: order._id });
      new window.Razorpay({
        key: pay.key, amount: pay.amount, currency: 'INR', name: s.businessName || 'Saree Store', order_id: pay.razorpayOrderId,
        prefill: { name: a.name, contact: a.mobile },
        handler: async (resp) => { try { await api.post('/payments/verify', resp); clear(); nav(`/orders/${order._id}`); } catch (e) { setErr(errMsg(e, 'Payment verification failed')); } },
        modal: { ondismiss: () => { setBusy(false); setErr('Payment not completed. Your items are held for 30 minutes — open My Account > Orders to retry or cancel.'); } },
      }).open();
    } catch (e) { setErr(errMsg(e, e.message)); setBusy(false); }
  };
  const f = (k, ph, extra = {}) => <input className="input" placeholder={ph} value={a[k] || ''} onChange={(e) => setA({ ...a, [k]: e.target.value })} {...extra} />;
  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 md:grid-cols-[1fr_320px]">
      <section>
        <h1 className="mb-3 font-serif text-3xl text-maroon">Checkout</h1>
        {addrs.length > 0 && <select className="input mb-3" onChange={(e) => setA(addrs.find((x) => x._id === e.target.value) || blank)} value={a._id || ''}><option value="">Enter new address</option>{addrs.map((x) => <option key={x._id} value={x._id}>{x.name} – {x.line1}, {x.city}</option>)}</select>}
        <div className="grid gap-2 md:grid-cols-2">{f('name', 'Full name')}{f('mobile', 'Mobile', { inputMode: 'numeric' })}<div className="md:col-span-2">{f('line1', 'Address')}</div>{f('city', 'City')}{f('state', 'State')}{f('pincode', 'Pincode', { inputMode: 'numeric', maxLength: 6 })}</div>
        {!a._id && <label className="mt-2 flex gap-2 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} /> Save this address</label>}
        <h2 className="mt-5 font-medium">Payment</h2>
        <label className="flex gap-2"><input type="radio" checked={method === 'ONLINE'} onChange={() => setMethod('ONLINE')} /> UPI / Cards / Net Banking (Razorpay)</label>
        {s.codEnabled && <label className="flex gap-2"><input type="radio" checked={method === 'COD'} onChange={() => setMethod('COD')} /> Cash on Delivery</label>}
      </section>
      <aside className="h-fit rounded-xl bg-white p-4 shadow">
        <h2 className="font-medium">Review order</h2>
        {items.map(({ product: p, qty }) => <p key={p._id} className="flex justify-between text-sm"><span>{p.name} × {qty}</span><span>{inr(p.price * qty)}</span></p>)}
        <div className="mt-3 flex gap-2"><input className="input" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} /><button className="btn-outline" onClick={applyCoupon}>Apply</button></div>
        <hr className="my-3" />
        <p className="flex justify-between"><span>Subtotal</span>{inr(subtotal)}</p>
        {discount > 0 && <p className="flex justify-between text-green-700"><span>Discount ({coupon.code})</span>-{inr(discount)}</p>}
        <p className="flex justify-between"><span>Delivery</span>{delivery ? inr(delivery) : 'FREE'}</p>
        <p className="mt-1 flex justify-between text-lg font-semibold"><span>Total</span>{inr(total)}</p>
        {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
        <button className="btn mt-3 w-full" disabled={busy} onClick={place}>{busy ? 'Please wait…' : method === 'COD' ? 'Place Order' : 'Pay Now'}</button>
      </aside>
    </main>
  );
}
