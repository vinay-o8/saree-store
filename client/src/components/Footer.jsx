import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { errMsg } from '../utils/helpers';
export default function Footer() {
  const { settings: s } = useCart(); const [email, setEmail] = useState(''); const [msg, setMsg] = useState('');
  const sub = async (e) => { e.preventDefault(); try { setMsg((await api.post('/public/newsletter', { email })).data.message); setEmail(''); } catch (x) { setMsg(errMsg(x)); } };
  return (
    <>
      {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent('Hi, I need help with a saree')}`} target="_blank" rel="noreferrer" className="fixed bottom-4 right-4 z-30 rounded-full bg-green-600 px-4 py-3 text-sm font-medium text-white shadow-lg">WhatsApp</a>}
      <footer className="mt-12 bg-maroon-dark text-cream">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm md:grid-cols-4">
          <div><p className="font-serif text-lg text-gold">{s.businessName}</p><p className="mt-2">{s.address}</p><p>{s.phone}</p><p>{s.email}</p></div>
          <div className="flex flex-col gap-1"><b>Shop</b><Link to="/shop">All Sarees</Link><Link to="/shop?fabric=Polyester">Polyester</Link><Link to="/shop?fabric=Reshmi">Reshmi / Silk</Link><Link to="/shop?discounted=true">Offers</Link></div>
          <div className="flex flex-col gap-1"><b>Help</b><Link to="/faq">FAQ</Link><Link to="/contact">Contact Us</Link><Link to="/policy/shipping">Shipping Policy</Link><Link to="/policy/returns">Return & Refund</Link><Link to="/policy/privacy">Privacy Policy</Link><Link to="/policy/terms">Terms & Conditions</Link></div>
          <form onSubmit={sub}><b>Newsletter</b><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className="mt-2 w-full rounded px-3 py-2 text-gray-800" /><button className="btn mt-2 bg-gold text-black hover:bg-yellow-600">Subscribe</button>{msg && <p className="mt-1">{msg}</p>}</form>
        </div>
      </footer>
    </>
  );
}
