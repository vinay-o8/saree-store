import { useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { errMsg } from '../utils/helpers';

const Wrap = ({ title, children }) => <main className="mx-auto max-w-3xl px-4 py-8"><h1 className="mb-3 font-serif text-3xl text-maroon">{title}</h1><div className="space-y-3 leading-relaxed">{children}</div></main>;

export const About = () => { const { settings: s } = useCart(); return <Wrap title="About Us"><p>{s.businessName || 'We'} is a small family-run saree boutique bringing affordable Polyester sarees and rich Reshmi (silk) sarees directly to your doorstep.</p><p>Every saree is quality-checked before dispatch, and we are always a WhatsApp message away.</p></Wrap>; };

const FAQS = [['How long does delivery take?', 'Usually 4–7 business days across India.'], ['Can I cancel my order?', 'Yes, until it is shipped, from My Account > Orders.'], ['What payment methods are accepted?', 'UPI, cards, net banking and Cash on Delivery (where enabled).'], ['Why is there a per-order quantity limit?', 'Many designs are limited-piece so every customer gets a fair chance.']];
export const FAQ = () => <Wrap title="FAQ">{FAQS.map(([q, a]) => <div key={q}><b>{q}</b><p>{a}</p></div>)}</Wrap>;

export function Policy() {
  const { type } = useParams(); const { settings: s } = useCart();
  const P = {
    privacy: ['Privacy Policy', 'We collect your name, contact details and address only to process orders and support you. We never sell your data. Payments are handled by Razorpay; we do not store card details.'],
    terms: ['Terms & Conditions', 'By ordering you agree that product colours may vary slightly from photos, that orders are subject to stock availability, and that prices may change without notice.'],
    returns: ['Return & Refund Policy', s.returnPolicy], shipping: ['Shipping Policy', s.shippingPolicy],
  }[type] || ['Policy', ''];
  return <Wrap title={P[0]}><p className="whitespace-pre-line">{P[1]}</p></Wrap>;
}

export function Contact() {
  const { settings: s } = useCart(); const [f, setF] = useState({ name: '', email: '', mobile: '', text: '', type: 'contact' }); const [m, setM] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return <Wrap title="Contact Us"><p>{s.address}<br />{s.phone} · {s.email}</p>
    <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); try { setM((await api.post('/public/contact', f)).data.message); setF({ ...f, text: '' }); } catch (x) { setM(errMsg(x)); } }}>
      <input className="input" placeholder="Name" value={f.name} onChange={set('name')} required /><input className="input" type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
      <input className="input" placeholder="Mobile (optional)" value={f.mobile} onChange={set('mobile')} />
      <select className="input" value={f.type} onChange={set('type')}><option value="contact">Enquiry</option><option value="feedback">Feedback</option></select>
      <textarea className="input" rows="4" placeholder="Message" value={f.text} onChange={set('text')} required /><button className="btn">Send</button>{m && <p className="text-sm">{m}</p>}</form></Wrap>;
}
