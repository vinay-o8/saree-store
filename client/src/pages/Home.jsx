import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

function Row({ title, query, link }) {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/products', { params: { limit: 4, ...query } }).then((r) => setItems(r.data.items)).catch(() => {}); }, []);
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-3 flex items-end justify-between"><h2 className="font-serif text-2xl text-maroon">{title}</h2><Link to={link} className="text-sm text-maroon underline">View all</Link></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </section>
  );
}

export default function Home() {
  const { settings: s } = useCart(); const [t, setT] = useState([]);
  useEffect(() => { document.title = `${s.businessName || 'Saree Store'} – Polyester & Reshmi Sarees`; }, [s]);
  useEffect(() => { api.get('/public/testimonials').then((r) => setT(r.data)).catch(() => {}); }, []);
  const banner = s.banners?.[0];
  return (
    <main>
      <section className="relative bg-gradient-to-r from-maroon to-maroon-dark text-cream">
        {banner?.imageUrl && <img src={banner.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        <div className="relative mx-auto max-w-6xl px-4 py-16 text-center md:py-24">
          <h1 className="font-serif text-4xl text-gold md:text-5xl">{banner?.title || 'Elegance in Every Drape'}</h1>
          <p className="mt-3">Premium Polyester & Reshmi sarees for every festival and occasion.</p>
          <Link to={banner?.link || '/shop'} className="btn mt-6 bg-gold text-black hover:bg-yellow-600">Shop Now</Link>
        </div>
      </section>
      <div className="bg-blush py-3 text-center text-sm text-maroon">Festival offers live now — free delivery above ₹{s.freeDeliveryAbove ?? 2000}</div>
      <Row title="New Arrivals" query={{ sort: 'newest' }} link="/shop?sort=newest" />
      <Row title="Best Sellers" query={{ sort: 'best' }} link="/shop?sort=best" />
      <Row title="Polyester Sarees" query={{ fabric: 'Polyester' }} link="/shop?fabric=Polyester" />
      <Row title="Reshmi / Silk Sarees" query={{ fabric: 'Reshmi' }} link="/shop?fabric=Reshmi" />
      <Row title="Special Discounts" query={{ discounted: 'true' }} link="/shop?discounted=true" />
      {t.length > 0 && <section className="mx-auto max-w-6xl px-4 py-8"><h2 className="mb-3 font-serif text-2xl text-maroon">What our customers say</h2>
        <div className="grid gap-3 md:grid-cols-3">{t.map((r) => <blockquote key={r._id} className="rounded-xl bg-white p-4 shadow"><p>“{r.comment}”</p><footer className="mt-2 text-sm text-gray-500">— {r.user?.name} · {'★'.repeat(r.rating)}</footer></blockquote>)}</div></section>}
      <section className="mx-auto max-w-6xl px-4 py-8 text-center"><h2 className="font-serif text-2xl text-maroon">Contact us</h2><p className="mt-1">{s.phone} · {s.email}</p><p>{s.address}</p></section>
    </main>
  );
}
