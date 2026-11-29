import { NavLink } from 'react-router-dom';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/books', label: 'Kelola Buku' },
  { to: '/admin/categories', label: 'Kelola Kategori' },
  { to: '/admin/stock', label: 'Kelola Stok' },
  { to: '/admin/orders', label: 'Kelola Pesanan' },
  { to: '/admin/payments', label: 'Verifikasi Pembayaran' },
  { to: '/admin/reports', label: 'Laporan Penjualan' },
];

export default function AdminSidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 min-h-screen">
      <div className="h-16 flex items-center px-6 font-bold text-lg text-white border-b border-slate-800">
        Admin Toko Buku
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {adminLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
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
  );
}
