import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../utils/helpers';
export default function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const [f, setF] = useState({ id: '', pw: '' }); const [remember, setRemember] = useState(true); const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { await login(f.id, f.pw, remember); nav(loc.state?.from || '/account'); } catch (x) { setErr(errMsg(x, 'Login failed')); }
  };
  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="mb-4 font-serif text-3xl text-maroon">Login</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className="input" placeholder="Email or mobile" value={f.id} onChange={(e) => setF({ ...f, id: e.target.value })} />
        <input className="input" type="password" placeholder="Password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} />
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn w-full">Login</button>
      </form>
      <p className="mt-3 text-sm"><Link className="underline" to="/forgot">Forgot password?</Link> · <Link className="underline" to="/register">Create account</Link></p>
    </main>
  );
}
