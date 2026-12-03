import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
const items = [['', 'Dashboard', 'reports'], ['products', 'Products', 'products'], ['inventory', 'Inventory', 'inventory'], ['orders', 'Orders', 'orders'], ['customers', 'Customers', 'customers'], ['reports', 'Reports', 'reports'], ['settings', 'Settings', 'settings']];
export default function AdminLayout() {
  const { admin, adminLogout } = useAuth();
  const allowed = (p) => admin.role === 'superadmin' || admin.permissions.includes(p);
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-maroon-dark p-4 text-cream md:w-56">
        <p className="mb-4 font-serif text-xl text-gold">Admin</p>
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {items.filter(([, , p]) => allowed(p)).map(([p, l]) => <NavLink key={l} end={p === ''} to={`/admin/${p}`} className={({ isActive }) => `whitespace-nowrap rounded px-3 py-2 text-sm ${isActive ? 'bg-maroon' : 'hover:bg-maroon/60'}`}>{l}</NavLink>)}
          <a href="/" className="px-3 py-2 text-sm">View store</a>
          <button onClick={adminLogout} className="px-3 py-2 text-left text-sm text-gold">Logout</button>
        </nav>
      </aside>
      <div className="min-w-0 flex-1 p-4"><Outlet /></div>
    </div>
  );
}
