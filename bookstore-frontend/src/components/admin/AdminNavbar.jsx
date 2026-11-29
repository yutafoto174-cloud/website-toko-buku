import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export default function AdminNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
      <span className="text-sm font-medium text-slate-600">
        Halo, <strong className="text-slate-900">{user?.name || 'Admin'}</strong>
      </span>
      <div className="flex items-center gap-4 text-sm">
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
