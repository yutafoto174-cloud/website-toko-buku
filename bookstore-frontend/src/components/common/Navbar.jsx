import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';

/**
 * Navbar utama untuk halaman publik dan pelanggan.
 * Mendukung tampilan desktop (menu sejajar) dan mobile (tombol hamburger dropdown).
 */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  // State untuk membuka/menutup dropdown menu di layar HP
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* shrink-0 mencegah logo tergencet di layar sempit; teks PustakaKu sudah ada di dalam logo */}
        <Link to="/" className="flex items-center shrink-0" aria-label="PustakaKu Beranda">
          <img
            src="/images/logo.png"
            alt="PustakaKu"
            className="h-10 md:h-12 w-auto object-contain"
          />
        </Link>

        {/* Navigasi desktop: tampil mulai ukuran layar md ke atas */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-700">
          <Link to="/" className="hover:text-blue-600">Beranda</Link>
          <Link to="/catalog" className="hover:text-blue-600">Katalog</Link>
          {/* Tautan ke halaman Rekomendasi AI di navigasi utama desktop */}
          <Link to="/ai-recommendations" className="hover:text-blue-600">Rekomendasi AI</Link>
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

        {/* Kontrol mobile: tombol keranjang ringkas + tombol hamburger */}
        <div className="flex md:hidden items-center gap-3">
          <Link to="/cart" className="text-sm font-medium text-slate-700 hover:text-blue-600">
            Keranjang ({totalItems})
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu navigasi"
            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Dropdown menu mobile saat tombol hamburger diklik */}
      {menuOpen && (
        <nav className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 text-sm font-medium text-slate-700">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block py-2 hover:text-blue-600">
            Beranda
          </Link>
          <Link to="/catalog" onClick={() => setMenuOpen(false)} className="block py-2 hover:text-blue-600">
            Katalog
          </Link>
          {/* Tautan ke halaman Rekomendasi AI di menu dropdown mobile */}
          <Link to="/ai-recommendations" onClick={() => setMenuOpen(false)} className="block py-2 hover:text-blue-600">
            Rekomendasi AI
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                to={user?.role === 'admin' ? '/admin' : '/customer'}
                onClick={() => setMenuOpen(false)}
                className="block py-2 hover:text-blue-600"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left py-2 text-red-600 hover:underline"
              >
                Keluar
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Daftar
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
