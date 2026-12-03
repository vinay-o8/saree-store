import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { inr, errMsg } from '../utils/helpers';

const TABS = ['Profile', 'Orders', 'Addresses', 'Wishlist'];
const blank = { name: '', mobile: '', line1: '', city: '', state: '', pincode: '' };

function Profile() {
  const [p, setP] = useState(null); const [pw, setPw] = useState({ current: '', password: '' }); const [m, setM] = useState('');
  useEffect(() => { api.get('/customer/profile').then((r) => setP(r.data)); }, []);
  if (!p) return null;
  return (<div className="grid gap-6 md:grid-cols-2">
    <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); try { await api.put('/customer/profile', { name: p.name, mobile: p.mobile }); setM('Profile saved'); } catch (x) { setM(errMsg(x)); } }}>
      <h3 className="font-medium">Edit profile</h3>
      <input className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
      <input className="input" value={p.mobile} onChange={(e) => setP({ ...p, mobile: e.target.value })} />
      <p className="text-sm text-gray-500">{p.email} {p.emailVerified ? '✓ verified' : '(not verified)'}</p><button className="btn">Save</button></form>
    <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); try { await api.put('/customer/password', pw); setM('Password changed'); setPw({ current: '', password: '' }); } catch (x) { setM(errMsg(x)); } }}>
      <h3 className="font-medium">Change password</h3>
      <input className="input" type="password" placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
      <input className="input" type="password" placeholder="New password (min 8)" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} /><button className="btn">Update</button></form>
    {m && <p className="text-sm md:col-span-2">{m}</p>}</div>);
}

function Orders() {
  const [os, setOs] = useState(null);
  useEffect(() => { api.get('/orders/mine').then((r) => setOs(r.data)); }, []);
  if (!os) return <p>Loading…</p>; if (!os.length) return <p>No orders yet.</p>;
  return <div className="space-y-2">{os.map((o) => <Link key={o._id} to={`/orders/${o._id}`} className="flex flex-wrap justify-between gap-2 rounded-lg bg-white p-3 shadow-sm"><span><b>{o.orderNo}</b> · {new Date(o.createdAt).toLocaleDateString('en-IN')}</span><span>{inr(o.total)} · {o.status} · {o.paymentStatus}</span></Link>)}</div>;
}

function Addresses() {
  const [list, setList] = useState([]); const [a, setA] = useState(blank); const load = () => api.get('/customer/addresses').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  const save = async (e) => { e.preventDefault(); a._id ? await api.put(`/customer/addresses/${a._id}`, a) : await api.post('/customer/addresses', { ...a, isDefault: !list.length }); setA(blank); load(); };
  return (<div className="grid gap-6 md:grid-cols-2"><div className="space-y-2">{list.map((x) => <div key={x._id} className="rounded-lg bg-white p-3 text-sm shadow-sm"><b>{x.name}</b> {x.isDefault && '(default)'}<br />{x.line1}, {x.city}, {x.state} {x.pincode}<br />{x.mobile}<div className="mt-1 flex gap-3"><button className="text-maroon underline" onClick={() => setA(x)}>Edit</button><button className="text-red-600" onClick={async () => { await api.delete(`/customer/addresses/${x._id}`); load(); }}>Delete</button></div></div>)}</div>
    <form onSubmit={save} className="space-y-2"><h3 className="font-medium">{a._id ? 'Edit' : 'Add'} address</h3>
      {['name', 'mobile', 'line1', 'city', 'state', 'pincode'].map((k) => <input key={k} required className="input" placeholder={k === 'line1' ? 'Address' : k} value={a[k] || ''} onChange={(e) => setA({ ...a, [k]: e.target.value })} />)}
      <button className="btn">Save address</button></form></div>);
}

function Wishlist() {
  const [items, setItems] = useState(null); useEffect(() => { api.get('/customer/wishlist').then((r) => setItems(r.data)); }, []);
  if (!items) return <p>Loading…</p>; if (!items.length) return <p>Your wishlist is empty.</p>;
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map((p) => <ProductCard key={p._id} p={p} />)}</div>;
}

export default function Account() {
  const { user } = useAuth(); const [tab, setTab] = useState('Profile');
  const View = { Profile, Orders, Addresses, Wishlist }[tab];
  return (<main className="mx-auto max-w-5xl px-4 py-6"><h1 className="font-serif text-3xl text-maroon">Welcome, {user?.name}</h1>
    <div className="my-4 flex gap-2 overflow-x-auto">{TABS.map((t) => <button key={t} className={t === tab ? 'btn' : 'btn-outline'} onClick={() => setTab(t)}>{t}</button>)}</div><View /></main>);
}
