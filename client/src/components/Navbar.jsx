import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
const links = [['/', 'Home'], ['/shop', 'Shop'], ['/shop?fabric=Polyester', 'Polyester Sarees'], ['/shop?fabric=Reshmi', 'Reshmi Sarees'], ['/shop?sort=newest', 'New Arrivals'], ['/shop?discounted=true', 'Offers'], ['/about', 'About Us'], ['/contact', 'Contact Us']];
export default function Navbar() {
  const { user, logout } = useAuth(); const { count, settings } = useCart(); const nav = useNavigate();
  const [open, setOpen] = useState(false); const [q, setQ] = useState('');
  return (
    <header className="sticky top-0 z-20 bg-maroon text-cream shadow">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-serif text-xl text-gold">
          {settings.logoUrl && <img src={settings.logoUrl} alt="" className="h-8 w-8 rounded-full object-cover" />}{settings.businessName || 'Saree Store'}
        </Link>
        <form onSubmit={(e) => { e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`); }} className="ml-auto hidden flex-1 max-w-xs md:block">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sarees…" className="w-full rounded-full px-3 py-1 text-sm text-gray-800" />
        </form>
        <Link to="/cart" className="ml-auto md:ml-0">Cart ({count})</Link>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
      <nav className={`${open ? 'flex' : 'hidden'} flex-col gap-2 border-t border-maroon-dark px-4 py-2 text-sm md:flex md:flex-row md:flex-wrap md:items-center md:justify-center md:gap-4`} onClick={() => setOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`); }} className="md:hidden"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sarees…" className="w-full rounded px-3 py-1 text-gray-800" /></form>
        {links.map(([to, l]) => <Link key={l} to={to} className="hover:text-gold">{l}</Link>)}
        {user ? <><Link to="/account" className="hover:text-gold">My Account</Link><button className="text-left hover:text-gold" onClick={logout}>Logout</button></>
              : <Link to="/login" className="hover:text-gold">Login / Register</Link>}
      </nav>
    </header>
  );
}
