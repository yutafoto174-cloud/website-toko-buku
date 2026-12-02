import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar';

/**
 * Layout halaman panel admin (AdminSidebar, AdminNavbar, dan Outlet halaman anak).
 * Mengelola state sidebarOpen untuk drawer navigasi pada layar HP.
 */
export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-100">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminNavbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/**Layout (bookstore-frontend/src/layouts/) adalah kerangka atau bingkai tampilan halaman yang bagian pinggirnya selalu tetap (seperti Sidebar, Navbar, dan Footer), sedangkan bagian tengahnya berganti-ganti sesuai halaman yang sedang dibuka.*/


/**Tanpa Layout, Anda harus mengetik ulang <AdminSidebar /> dan <AdminNavbar /> di semua 7 halaman admin (Dashboard, Kelola Buku, Kelola Kategori, dll.). Dengan Layout, kerangkanya cukup dibuat 1 kali, lalu React Router memakai <Outlet /> sebagai "lubang" tempat isi halaman yang aktif ditampilkan.*/