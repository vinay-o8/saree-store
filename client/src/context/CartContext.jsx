import { createContext, useContext, useEffect, useState } from 'react';
import api from '../utils/api';
const Ctx = createContext();
export const useCart = () => useContext(Ctx);
const read = () => { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; } };

export function CartProvider({ children }) {
  const [items, setItems] = useState(read);
  const [settings, setSettings] = useState({});
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items]);
  useEffect(() => { api.get('/public/settings').then((r) => setSettings(r.data)).catch(() => {}); }, []);

  const limit = (p) => Math.max(0, Math.min(p.stock, p.maxPerCustomer));
  const add = (p, qty = 1) => setItems((cur) => {
    const snap = { _id: p._id, slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, image: p.images?.[0]?.url, stock: p.stock, maxPerCustomer: p.maxPerCustomer };
    const ex = cur.find((i) => i.product._id === p._id);
    if (ex) return cur.map((i) => i === ex ? { product: snap, qty: Math.min(ex.qty + qty, limit(p)) } : i);
    return [...cur, { product: snap, qty: Math.min(qty, limit(p)) }];
  });
  const setQty = (id, qty) => setItems((cur) => cur.map((i) => i.product._id === id ? { ...i, qty: Math.max(1, Math.min(qty, limit(i.product))) } : i));
  const remove = (id) => setItems((cur) => cur.filter((i) => i.product._id !== id));
  const clear = () => setItems([]);
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);
  return <Ctx.Provider value={{ items, add, setQty, remove, clear, subtotal, count, settings }}>{children}</Ctx.Provider>;
}
