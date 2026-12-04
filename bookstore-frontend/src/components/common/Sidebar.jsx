import { NavLink } from 'react-router-dom';

const customerLinks = [
  { to: '/customer', label: 'Dashboard', end: true },
  { to: '/customer/ai-recommendations', label: 'Rekomendasi AI' },
  { to: '/customer/orders', label: 'Pesanan Saya' },
  { to: '/cart', label: 'Keranjang' },
  { to: '/customer/profile', label: 'Profil' },
];
/**
 * Sidebar navigasi area pelanggan (Dashboard, Pesanan Saya, Keranjang, Profil).
 * Digunakan di dalam CustomerLayout.
 */
export default function Sidebar() {
  return (
    <aside className="w-full md:w-60 shrink-0 bg-white rounded-xl border border-slate-200 p-4 h-fit">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 px-3">
        Menu Pelanggan
      </h2>
      <nav className="flex flex-col gap-1">
        {customerLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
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
