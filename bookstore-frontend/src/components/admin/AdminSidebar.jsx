import { NavLink } from 'react-router-dom';

// Daftar menu navigasi sidebar admin sesuai route di App.jsx
const adminLinks = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/books', label: 'Kelola Buku' },
  { to: '/admin/categories', label: 'Kelola Kategori' },
  { to: '/admin/stock', label: 'Kelola Stok' },
  { to: '/admin/orders', label: 'Kelola Pesanan' },
  { to: '/admin/payments', label: 'Verifikasi Pembayaran' },
  { to: '/admin/reports', label: 'Laporan Penjualan' },
];

/**
 * Sidebar navigasi utama untuk panel admin (digunakan oleh AdminLayout).
 * Di desktop tampil permanen di kiri; di HP tampil sebagai drawer geser saat isOpen true.
 */
export default function AdminSidebar({ isOpen = false, onClose }) {
  return (
    <>
      {/* Backdrop gelap di HP saat sidebar terbuka */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 min-h-screen transform transition-transform duration-200 md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-6 font-bold text-lg text-white border-b border-slate-800">
          <span>Admin PustakaKu</span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup menu admin"
              className="md:hidden text-slate-400 hover:text-white text-xl leading-none"
            >
              &times;
            </button>
          )}
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {adminLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
