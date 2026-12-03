import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
export default function AdminLogin() {
  const { adminLogin } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', pw: '' }); const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); try { await adminLogin(f.email, f.pw); nav('/admin'); } catch (x) { setErr(x.response?.data?.message || 'Login failed'); } };
  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-4 font-serif text-3xl text-maroon">Admin Login</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className="input" placeholder="Admin email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className="input" type="password" placeholder="Password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn w-full">Sign in</button>
      </form>
    </main>
  );
}
