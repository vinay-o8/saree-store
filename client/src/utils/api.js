import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });
const get = (k) => localStorage.getItem(k) || sessionStorage.getItem(k);
api.interceptors.request.use((cfg) => {
  // admin pages use the admin token, everything else the customer token
  const t = get(location.pathname.startsWith('/admin') ? 'admin_token' : 'token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
export default api;
