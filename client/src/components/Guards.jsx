import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
// UI convenience only — real protection is the backend JWT + role/permission checks.
export const CustomerRoute = ({ children }) => { const l = useLocation(); return useAuth().user ? children : <Navigate to="/login" state={{ from: l.pathname }} />; };
export const AdminRoute = ({ children }) => (useAuth().admin ? children : <Navigate to="/admin/login" />);
