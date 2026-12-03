import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { errMsg } from '../utils/helpers';

const Box = ({ title, children }) => <main className="mx-auto max-w-sm px-4 py-12"><h1 className="mb-4 font-serif text-3xl text-maroon">{title}</h1>{children}</main>;

export function Register() {
  const nav = useNavigate(); const [f, setF] = useState({ name: '', email: '', mobile: '', password: '', confirm: '', address: '' }); const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (f.password !== f.confirm) return setErr('Passwords do not match');
    try {
      await api.post('/auth/register', { name: f.name, email: f.email, mobile: f.mobile, password: f.password });
      setOk('Registered! Check your email to verify, then log in.'); setTimeout(() => nav('/login'), 2500);
    } catch (x) { setErr(errMsg(x)); }
  };
  return <Box title="Create account"><form onSubmit={submit} className="space-y-3">
    <input className="input" placeholder="Full name" value={f.name} onChange={set('name')} required />
    <input className="input" type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
    <input className="input" placeholder="Mobile (10 digits)" value={f.mobile} onChange={set('mobile')} inputMode="numeric" required />
    <input className="input" type="password" placeholder="Password (min 8)" value={f.password} onChange={set('password')} required />
    <input className="input" type="password" placeholder="Confirm password" value={f.confirm} onChange={set('confirm')} required />
    <textarea className="input" placeholder="Address (you can also add it at checkout)" value={f.address} onChange={set('address')} />
    {err && <p className="text-sm text-red-600">{err}</p>}{ok && <p className="text-sm text-green-700">{ok}</p>}
    <button className="btn w-full">Register</button></form><p className="mt-3 text-sm">Have an account? <Link className="underline" to="/login">Login</Link></p></Box>;
}

export function Forgot() {
  const [email, setEmail] = useState(''); const [msg, setMsg] = useState('');
  return <Box title="Forgot password"><form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { setMsg((await api.post('/auth/forgot', { email })).data.message); } catch (x) { setMsg(errMsg(x)); } }}>
    <input className="input" type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} required /><button className="btn w-full">Send reset link</button>{msg && <p className="text-sm">{msg}</p>}</form></Box>;
}

export function Reset() {
  const { token } = useParams(); const nav = useNavigate(); const [pw, setPw] = useState(''); const [msg, setMsg] = useState('');
  return <Box title="Reset password"><form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); try { await api.post(`/auth/reset/${token}`, { password: pw }); nav('/login'); } catch (x) { setMsg(errMsg(x)); } }}>
    <input className="input" type="password" placeholder="New password (min 8)" value={pw} onChange={(e) => setPw(e.target.value)} required /><button className="btn w-full">Update password</button>{msg && <p className="text-sm text-red-600">{msg}</p>}</form></Box>;
}

export function Verify() {
  const { token } = useParams(); const [msg, setMsg] = useState('Verifying…');
  useEffect(() => { api.get(`/auth/verify/${token}`).then((r) => setMsg(r.data.message)).catch((e) => setMsg(errMsg(e))); }, [token]);
  return <Box title="Email verification"><p>{msg}</p><Link className="btn mt-4" to="/login">Go to login</Link></Box>;
}
