import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

/**
 * Navbar atas untuk area admin (digunakan oleh AdminLayout).
 * Menyediakan tombol menu mobile, sapaan admin, link ke toko, dan tombol logout.
 */
export default function AdminNavbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Menghapus sesi login lalu mengarahkan admin kembali ke halaman /login
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between gap-2">
      <div className="flex items-center gap-3 min-w-0">
        {/* Tombol buka sidebar admin khusus layar HP */}
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Buka menu admin"
            className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        <span className="text-sm font-medium text-slate-600 truncate">
          Halo, <strong className="text-slate-900">{user?.name || 'Admin'}</strong>
        </span>
      </div>
      <div className="flex items-center gap-3 md:gap-4 text-sm shrink-0">
        <Link to="/" className="text-blue-600 hover:underline">
          Lihat Toko
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
        >
          Keluar
        </button>
      </div>
    </header>
  );
}
