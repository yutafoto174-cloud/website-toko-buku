import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Loading from './Loading';

/**
 * Pembungkus rute yang membatasi akses berdasarkan status login dan peran pengguna.
 * Terhubung ke useAuth dan digunakan di App.jsx.
 * @param {string[]} [allowedRoles=[]] - Daftar role yang diizinkan mengakses rute.
 */
export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <Loading text="Memeriksa autentikasi..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children || <Outlet />;
}
