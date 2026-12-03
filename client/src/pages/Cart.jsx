import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { inr } from '../utils/helpers';
export default function Cart() {
  const { items, setQty, remove, subtotal, settings: s } = useCart();
  if (!items.length) return <main className="mx-auto max-w-3xl px-4 py-12 text-center"><h1 className="font-serif text-3xl text-maroon">Your cart is empty</h1><Link to="/shop" className="btn mt-4">Browse sarees</Link></main>;
  const delivery = subtotal >= (s.freeDeliveryAbove ?? 2000) ? 0 : (s.deliveryCharge ?? 80);
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-4 font-serif text-3xl text-maroon">Shopping Cart</h1>
      <div className="space-y-3">{items.map(({ product: p, qty }) => (
        <div key={p._id} className="flex gap-3 rounded-xl bg-white p-3 shadow">
          <img src={p.image} alt="" className="h-24 w-20 rounded object-cover" />
          <div className="flex-1"><Link to={`/product/${p.slug}`} className="font-medium">{p.name}</Link><p className="text-sm text-gray-500">{inr(p.price)} each · max {Math.min(p.stock, p.maxPerCustomer)} per order</p>
            <div className="mt-2 flex items-center gap-2"><button className="btn-outline px-3 py-1" onClick={() => setQty(p._id, qty - 1)}>−</button><span>{qty}</span><button className="btn-outline px-3 py-1" onClick={() => setQty(p._id, qty + 1)}>+</button><button className="ml-auto text-sm text-red-600" onClick={() => remove(p._id)}>Remove</button></div></div>
          <b>{inr(p.price * qty)}</b>
        </div>))}</div>
      <div className="mt-4 rounded-xl bg-white p-4 shadow"><p className="flex justify-between"><span>Subtotal</span><b>{inr(subtotal)}</b></p><p className="flex justify-between text-sm"><span>Delivery</span><span>{delivery ? inr(delivery) : 'FREE'}</span></p><p className="text-xs text-gray-500">Coupons are applied at checkout. Final prices are confirmed by the server.</p><Link to="/checkout" className="btn mt-3 block text-center">Proceed to Checkout</Link></div>
    </main>
  );
}
