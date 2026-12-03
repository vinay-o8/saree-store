import { Link } from 'react-router-dom';
import { inr, stockLabel } from '../utils/helpers';
export default function ProductCard({ p }) {
  const st = stockLabel(p);
  return (
    <Link to={`/product/${p.slug}`} className="group overflow-hidden rounded-xl bg-white shadow transition hover:shadow-lg">
      <div className="relative aspect-[3/4] overflow-hidden bg-blush">
        {p.images?.[0] && <img src={p.images[0].url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />}
        {p.discountPercent > 0 && <span className="absolute left-2 top-2 rounded bg-maroon px-2 py-0.5 text-xs text-white">{p.discountPercent}% OFF</span>}
      </div>
      <div className="p-3">
        <p className="truncate font-medium">{p.name}</p>
        <p className="text-xs text-gray-500">{p.fabric} · {p.colour}</p>
        <p className="mt-1"><b className="text-maroon">{inr(p.price)}</b> {p.mrp > p.price && <s className="text-xs text-gray-400">{inr(p.mrp)}</s>}</p>
        <p className={`text-xs ${st.c}`}>{p.ratingCount > 0 && `★ ${p.ratingAvg} · `}{st.t}</p>
      </div>
    </Link>
  );
}
