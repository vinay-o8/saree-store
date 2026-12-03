import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../utils/helpers';

const PERMS = ['products', 'inventory', 'orders', 'customers', 'reports', 'settings', 'admins'];
const Img = ({ value, onChange }) => <div className="flex items-center gap-2">{value && <img src={value} alt="" className="h-10 w-16 rounded object-cover" />}<input type="file" accept="image/*" onChange={async (e) => { const fd = new FormData(); fd.append('image', e.target.files[0]); try { onChange((await api.post('/admin/upload', fd)).data.url); } catch (x) { alert(errMsg(x)); } }} /></div>;

function Business() {
  const [s, setS] = useState(null); const [m, setM] = useState('');
  useEffect(() => { api.get('/admin/settings').then((r) => setS(r.data)); }, []);
  if (!s) return null; const set = (k) => (e) => setS({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const text = [['businessName', 'Business name'], ['phone', 'Phone'], ['email', 'Email'], ['whatsapp', 'WhatsApp number (e.g. 919876543210)'], ['address', 'Address'], ['deliveryCharge', 'Delivery charge ₹'], ['freeDeliveryAbove', 'Free delivery above ₹']];
  return (<form className="grid gap-3 md:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); try { await api.put('/admin/settings', s); setM('Saved'); } catch (x) { setM(errMsg(x)); } }}>
    {text.map(([k, l]) => <label key={k} className="text-sm">{l}<input className="input" value={s[k] ?? ''} onChange={set(k)} /></label>)}
    <label className="text-sm">Logo<Img value={s.logoUrl} onChange={(u) => setS({ ...s, logoUrl: u })} /></label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.codEnabled} onChange={set('codEnabled')} /> Cash on Delivery enabled</label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.notificationsEnabled} onChange={set('notificationsEnabled')} /> Email customers on order status changes</label>
    <label className="text-sm md:col-span-2">Return & refund policy<textarea className="input" rows="3" value={s.returnPolicy} onChange={set('returnPolicy')} /></label>
    <label className="text-sm md:col-span-2">Shipping policy<textarea className="input" rows="3" value={s.shippingPolicy} onChange={set('shippingPolicy')} /></label>
    <div className="md:col-span-2"><b className="text-sm">Promotional banners</b>
      {(s.banners || []).map((b, i) => <div key={i} className="my-2 grid gap-2 rounded bg-white p-2 md:grid-cols-4"><Img value={b.imageUrl} onChange={(u) => setS({ ...s, banners: s.banners.map((x, j) => j === i ? { ...x, imageUrl: u } : x) })} /><input className="input" placeholder="Title" value={b.title || ''} onChange={(e) => setS({ ...s, banners: s.banners.map((x, j) => j === i ? { ...x, title: e.target.value } : x) })} /><input className="input" placeholder="Link e.g. /shop?discounted=true" value={b.link || ''} onChange={(e) => setS({ ...s, banners: s.banners.map((x, j) => j === i ? { ...x, link: e.target.value } : x) })} /><button type="button" className="text-red-600" onClick={() => setS({ ...s, banners: s.banners.filter((_, j) => j !== i) })}>Remove</button></div>)}
      <button type="button" className="btn-outline" onClick={() => setS({ ...s, banners: [...(s.banners || []), {}] })}>+ Add banner</button></div>
    <div className="md:col-span-2"><button className="btn">Save settings</button> <span className="text-sm">{m}</span></div></form>);
}

function Coupons() {
  const [list, setList] = useState([]); const [c, setC] = useState({ code: '', type: 'PERCENT', value: '', minOrder: 0, maxDiscount: '', expiresAt: '', usageLimit: '' }); const [m, setM] = useState('');
  const load = () => api.get('/admin/coupons').then((r) => setList(r.data)); useEffect(() => { load(); }, []);
  return (<div><form className="grid gap-2 md:grid-cols-4" onSubmit={async (e) => { e.preventDefault(); try { const b = { ...c }; ['maxDiscount', 'usageLimit'].forEach((k) => b[k] === '' && delete b[k]); await api.post('/admin/coupons', b); setM(''); load(); } catch (x) { setM(errMsg(x)); } }}>
    <input className="input" placeholder="CODE" value={c.code} onChange={(e) => setC({ ...c, code: e.target.value })} required />
    <select className="input" value={c.type} onChange={(e) => setC({ ...c, type: e.target.value })}><option value="PERCENT">% off</option><option value="FLAT">Flat ₹ off</option></select>
    <input className="input" type="number" placeholder="Value" value={c.value} onChange={(e) => setC({ ...c, value: e.target.value })} required />
    <input className="input" type="number" placeholder="Min order ₹" value={c.minOrder} onChange={(e) => setC({ ...c, minOrder: e.target.value })} />
    <input className="input" type="number" placeholder="Max discount ₹" value={c.maxDiscount} onChange={(e) => setC({ ...c, maxDiscount: e.target.value })} />
    <input className="input" type="number" placeholder="Usage limit" value={c.usageLimit} onChange={(e) => setC({ ...c, usageLimit: e.target.value })} />
    <input className="input" type="date" value={c.expiresAt} onChange={(e) => setC({ ...c, expiresAt: e.target.value })} required /><button className="btn">Add coupon</button>{m && <p className="text-sm text-red-600">{m}</p>}</form>
    <table className="mt-3 w-full text-sm"><tbody>{list.map((x) => <tr key={x._id} className="border-t"><td className="p-1"><b>{x.code}</b></td><td>{x.type === 'PERCENT' ? `${x.value}%` : `₹${x.value}`} · min ₹{x.minOrder} · used {x.used}{x.usageLimit ? `/${x.usageLimit}` : ''} · till {new Date(x.expiresAt).toLocaleDateString('en-IN')}</td>
      <td className="space-x-2 text-right"><button className="underline" onClick={async () => { await api.put(`/admin/coupons/${x._id}`, { isActive: !x.isActive }); load(); }}>{x.isActive ? 'Disable' : 'Enable'}</button><button className="text-red-600" onClick={async () => { await api.delete(`/admin/coupons/${x._id}`); load(); }}>Delete</button></td></tr>)}</tbody></table></div>);
}

function Admins() {
  const [list, setList] = useState([]); const [n, setN] = useState({ name: '', email: '', password: '', permissions: [] }); const [m, setM] = useState('');
  const load = () => api.get('/admin/admins').then((r) => setList(r.data)).catch((e) => setM(errMsg(e))); useEffect(() => { load(); }, []);
  const toggle = (arr, p) => arr.includes(p) ? arr.filter((x) => x !== p) : [...arr, p];
  return (<div>{m && <p className="text-red-600">{m}</p>}
    {list.map((a) => <div key={a._id} className="mb-2 rounded bg-white p-2 text-sm shadow-sm"><b>{a.name || a.email}</b> ({a.role}) {a.isActive ? '' : '· deactivated'}<br />{a.role === 'superadmin' ? 'All permissions' : PERMS.map((p) => <label key={p} className="mr-3"><input type="checkbox" checked={a.permissions.includes(p)} onChange={async () => { await api.patch(`/admin/admins/${a._id}`, { permissions: toggle(a.permissions, p) }); load(); }} /> {p}</label>)}
      {a.role !== 'superadmin' && <button className="ml-2 underline" onClick={async () => { await api.patch(`/admin/admins/${a._id}`, { isActive: !a.isActive }); load(); }}>{a.isActive ? 'Deactivate' : 'Activate'}</button>}</div>)}
    <form className="mt-3 grid gap-2 md:grid-cols-3" onSubmit={async (e) => { e.preventDefault(); try { await api.post('/admin/admins', n); setN({ name: '', email: '', password: '', permissions: [] }); load(); setM(''); } catch (x) { setM(errMsg(x)); } }}>
      <input className="input" placeholder="Name" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} /><input className="input" type="email" placeholder="Email" value={n.email} onChange={(e) => setN({ ...n, email: e.target.value })} required /><input className="input" type="password" placeholder="Password (min 8)" value={n.password} onChange={(e) => setN({ ...n, password: e.target.value })} required />
      <div className="md:col-span-3 text-sm">{PERMS.map((p) => <label key={p} className="mr-3"><input type="checkbox" checked={n.permissions.includes(p)} onChange={() => setN({ ...n, permissions: toggle(n.permissions, p) })} /> {p}</label>)}</div><button className="btn">Add admin</button></form></div>);
}

export default function AdminSettings() {
  const { admin } = useAuth(); const [tab, setTab] = useState('Business');
  const tabs = { Business, Coupons, ...(admin.role === 'superadmin' || admin.permissions.includes('admins') ? { Admins } : {}) }; const V = tabs[tab];
  return (<><h1 className="mb-3 font-serif text-3xl text-maroon">Settings</h1><div className="mb-4 flex gap-2">{Object.keys(tabs).map((t) => <button key={t} className={t === tab ? 'btn' : 'btn-outline'} onClick={() => setTab(t)}>{t}</button>)}</div><V /></>);
}
