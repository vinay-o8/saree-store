import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { CustomerRoute, AdminRoute } from './components/Guards';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import { Register, Forgot, Reset, Verify } from './pages/AuthPages';
import Account from './pages/Account';
import OrderDetail from './pages/OrderDetail';
import { About, FAQ, Policy, Contact } from './pages/Info';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminInventory from './pages/admin/AdminInventory';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';

const S = ({ children }) => <><Navbar />{children}<Footer /></>;
const C = ({ children }) => <S><CustomerRoute>{children}</CustomerRoute></S>;

export default function App() {
  return (
    <Routes>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
      <Route path="/" element={<S><Home /></S>} />
      <Route path="/shop" element={<S><Shop /></S>} />
      <Route path="/product/:slug" element={<S><ProductDetail /></S>} />
      <Route path="/cart" element={<S><Cart /></S>} />
      <Route path="/checkout" element={<C><Checkout /></C>} />
      <Route path="/login" element={<S><Login /></S>} />
      <Route path="/register" element={<S><Register /></S>} />
      <Route path="/forgot" element={<S><Forgot /></S>} />
      <Route path="/reset/:token" element={<S><Reset /></S>} />
      <Route path="/verify/:token" element={<S><Verify /></S>} />
      <Route path="/account" element={<C><Account /></C>} />
      <Route path="/orders/:id" element={<C><OrderDetail /></C>} />
      <Route path="/about" element={<S><About /></S>} />
      <Route path="/faq" element={<S><FAQ /></S>} />
      <Route path="/contact" element={<S><Contact /></S>} />
      <Route path="/policy/:type" element={<S><Policy /></S>} />
      <Route path="*" element={<S><main className="p-12 text-center">Page not found</main></S>} />
    </Routes>
  );
}
