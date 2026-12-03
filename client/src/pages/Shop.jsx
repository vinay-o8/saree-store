import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';

export default function Shop() {
  const [sp, setSp] = useSearchParams(); const [data, setData] = useState({ items: [], total: 0 }); const [facets, setFacets] = useState({ colours: [], designs: [] });
  const [loading, setLoading] = useState(true); const [showF, setShowF] = useState(false);
  const page = +sp.get('page') || 1; const LIMIT = 12;
  useEffect(() => { document.title = 'Shop Sarees'; api.get('/products/facets/all').then((r) => setFacets(r.data)).catch(() => {}); }, []);
  useEffect(() => { setLoading(true); api.get('/products', { params: { ...Object.fromEntries(sp), limit: LIMIT } }).then((r) => setData(r.data)).finally(() => setLoading(false)); }, [sp]);
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); n.delete('page'); setSp(n); };
  const pages = Math.ceil(data.total / LIMIT);
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="font-serif text-3xl text-maroon">Shop Sarees</h1>
        <div className="flex gap-2">
          <button className="btn-outline md:hidden" onClick={() => setShowF(!showF)}>Filters</button>
          <select className="input w-auto" value={sp.get('sort') || ''} onChange={(e) => set('sort', e.target.value)}>
            <option value="">Sort: Newest</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="best">Best Selling</option>
          </select>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className={`${showF ? 'block' : 'hidden'} space-y-3 rounded-xl bg-white p-4 shadow md:block`}>
          <input className="input" placeholder="Search" defaultValue={sp.get('q') || ''} onKeyDown={(e) => e.key === 'Enter' && set('q', e.target.value)} />
          <select className="input" value={sp.get('fabric') || ''} onChange={(e) => set('fabric', e.target.value)}><option value="">All fabrics</option><option>Polyester</option><option>Reshmi</option></select>
          <select className="input" value={sp.get('colour') || ''} onChange={(e) => set('colour', e.target.value)}><option value="">All colours</option>{facets.colours.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="input" value={sp.get('design') || ''} onChange={(e) => set('design', e.target.value)}><option value="">All designs</option>{facets.designs.map((c) => <option key={c}>{c}</option>)}</select>
          <div className="flex gap-2"><input className="input" type="number" placeholder="Min ₹" defaultValue={sp.get('minPrice') || ''} onBlur={(e) => set('minPrice', e.target.value)} /><input className="input" type="number" placeholder="Max ₹" defaultValue={sp.get('maxPrice') || ''} onBlur={(e) => set('maxPrice', e.target.value)} /></div>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={sp.get('inStock') === 'true'} onChange={(e) => set('inStock', e.target.checked && 'true')} /> In stock only</label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={sp.get('discounted') === 'true'} onChange={(e) => set('discounted', e.target.checked && 'true')} /> Discounted</label>
          <button className="btn-outline w-full" onClick={() => setSp({})}>Clear filters</button>
        </aside>
        <div>
          {loading ? <p>Loading…</p> : data.items.length === 0 ? <p>No sarees found.</p> :
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{data.items.map((p) => <ProductCard key={p._id} p={p} />)}</div>}
          {pages > 1 && <div className="mt-6 flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => <button key={i} onClick={() => { const n = new URLSearchParams(sp); n.set('page', i + 1); setSp(n); }} className={i + 1 === page ? 'btn' : 'btn-outline'}>{i + 1}</button>)}</div>}
        </div>
      </div>
    </main>
  );
}
