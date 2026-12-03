import { createContext, useContext, useState } from 'react';
import api from '../utils/api';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
// "Remember me" -> localStorage (persists); otherwise sessionStorage (cleared when tab closes)
const store = () => (localStorage.getItem('remember') === '0' ? sessionStorage : localStorage);
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || sessionStorage.getItem(k)); } catch { return null; } };
const clearKeys = (...ks) => ks.forEach((k) => { localStorage.removeItem(k); sessionStorage.removeItem(k); });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(read('user'));
  const [admin, setAdmin] = useState(read('admin'));
  const login = async (identifier, password, remember = true) => {
    const { data } = await api.post('/auth/login', { identifier, password });
    localStorage.setItem('remember', remember ? '1' : '0'); const s = store();
    s.setItem('token', data.token); s.setItem('user', JSON.stringify(data.user)); setUser(data.user);
  };
  const adminLogin = async (email, password) => {
    const { data } = await api.post('/auth/admin/login', { email, password });
    sessionStorage.setItem('admin_token', data.token); sessionStorage.setItem('admin', JSON.stringify(data.admin)); setAdmin(data.admin);
  };
  const logout = () => { clearKeys('token', 'user'); setUser(null); };
  const adminLogout = () => { clearKeys('admin_token', 'admin'); setAdmin(null); };
  return <Ctx.Provider value={{ user, admin, login, adminLogin, logout, adminLogout }}>{children}</Ctx.Provider>;
}
