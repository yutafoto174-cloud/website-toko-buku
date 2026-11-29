import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-blue-600">
          <img src="/images/logo.png" alt="Logo" className="h-8 w-auto rounded" />
          <span>Toko Buku</span>
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium text-slate-700">
          <Link to="/" className="hover:text-blue-600">Beranda</Link>
          <Link to="/catalog" className="hover:text-blue-600">Katalog</Link>
          <Link to="/cart" className="hover:text-blue-600">
            Keranjang ({totalItems})
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to={user?.role === 'admin' ? '/admin' : '/customer'}
                className="hover:text-blue-600"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Keluar
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Daftar
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
