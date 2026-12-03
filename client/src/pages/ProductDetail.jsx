import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { inr, stockLabel, errMsg } from '../utils/helpers';

export default function ProductDetail() {
  const { slug } = useParams(); const nav = useNavigate(); const { add } = useCart(); const { user } = useAuth();
  const [p, setP] = useState(null); const [img, setImg] = useState(0); const [qty, setQty] = useState(1); const [reviews, setReviews] = useState([]); const [wish, setWish] = useState(false); const [msg, setMsg] = useState('');
  useEffect(() => {
    api.get(`/products/${slug}`).then((r) => {
      setP(r.data); document.title = `${r.data.name} | Saree Store`;
      let m = document.querySelector('meta[name=description]'); if (m) m.content = (r.data.description || '').slice(0, 155);
      api.get(`/public/reviews/${r.data._id}`).then((x) => setReviews(x.data));
      if (user) api.get('/customer/wishlist-ids').then((x) => setWish(x.data.includes(r.data._id))).catch(() => {});
    }).catch(() => setP(false));
  }, [slug]);
  if (p === false) return <p className="p-8">Product not found.</p>;
  if (!p) return <p className="p-8">Loading…</p>;
  const st = stockLabel(p); const max = Math.min(p.stock, p.maxPerCustomer);
  const toggleWish = async () => { if (!user) return nav('/login'); setWish((await api.post(`/customer/wishlist/${p._id}`)).data.wishlisted); };
  const addCart = () => { add(p, qty); setMsg('Added to cart'); };
  const share = `https://wa.me/?text=${encodeURIComponent(`${p.name} – ${inr(p.price)}\n${location.href}`)}`;
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="aspect-[3/4] overflow-hidden rounded-xl bg-blush">{p.images[img] && <img src={p.images[img].url} alt={p.name} className="h-full w-full object-cover" />}</div>
          <div className="mt-2 flex gap-2 overflow-x-auto">{p.images.map((im, i) => <img key={i} src={im.url} alt="" onClick={() => setImg(i)} className={`h-16 w-14 cursor-pointer rounded object-cover ${i === img ? 'ring-2 ring-maroon' : ''}`} />)}</div>
        </div>
        <div>
          <h1 className="font-serif text-3xl text-maroon">{p.name}</h1>
          <p className="text-sm text-gray-500">SKU: {p.sku} · {p.category?.name}</p>
          {p.ratingCount > 0 && <p className="mt-1">★ {p.ratingAvg} ({p.ratingCount} reviews)</p>}
          <p className="mt-3 text-2xl"><b className="text-maroon">{inr(p.price)}</b> {p.mrp > p.price && <><s className="text-base text-gray-400">{inr(p.mrp)}</s> <span className="text-sm text-green-700">{p.discountPercent}% off</span></>}</p>
          <p className={`mt-1 font-medium ${st.c}`}>{st.t}</p>
          <dl className="mt-3 grid grid-cols-2 gap-1 text-sm"><dt className="text-gray-500">Fabric</dt><dd>{p.fabric}</dd><dt className="text-gray-500">Colour</dt><dd>{p.colour}</dd><dt className="text-gray-500">Design</dt><dd>{p.design}</dd><dt className="text-gray-500">Max per order</dt><dd>{p.maxPerCustomer}</dd></dl>
          <p className="mt-3 whitespace-pre-line text-sm">{p.description}</p>
          {p.stock > 0 && <div className="mt-4 flex items-center gap-2"><button className="btn-outline" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span className="w-8 text-center">{qty}</span><button className="btn-outline" onClick={() => setQty(Math.min(max, qty + 1))}>+</button></div>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn" disabled={p.stock <= 0} onClick={addCart}>Add to Cart</button>
            <button className="btn-outline" disabled={p.stock <= 0} onClick={() => { add(p, qty); nav('/checkout'); }}>Buy Now</button>
            <button className="btn-outline" onClick={toggleWish}>{wish ? '♥ Wishlisted' : '♡ Wishlist'}</button>
            <a className="btn-outline" href={share} target="_blank" rel="noreferrer">Share on WhatsApp</a>
          </div>
          {msg && <p className="mt-2 text-sm text-green-700">{msg} · <Link className="underline" to="/cart">View cart</Link></p>}
        </div>
      </div>
      <section className="mt-10"><h2 className="font-serif text-2xl text-maroon">Reviews</h2>
        {reviews.length === 0 ? <p className="text-sm text-gray-500">No reviews yet.</p> : reviews.map((r) => <div key={r._id} className="mt-2 rounded bg-white p-3 shadow-sm"><b>{r.user?.name}</b> <span className="text-gold">{'★'.repeat(r.rating)}</span><p className="text-sm">{r.comment}</p></div>)}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, description: p.description, image: p.images.map((i) => i.url), offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } }) }} />
    </main>
  );
}
