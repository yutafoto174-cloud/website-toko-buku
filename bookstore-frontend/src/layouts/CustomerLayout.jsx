import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Footer from '../components/common/Footer';

/**
 * Layout halaman area pelanggan (Navbar, Sidebar menu pelanggan, Outlet, dan Footer).
 * Digunakan oleh seluruh rute /customer di App.jsx.
 */
export default function CustomerLayout() {
  return (
    // overflow-x-hidden dan min-w-0 mencegah konten melebar keluar layar HP
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-x-hidden">
      <Navbar />
      <div className="flex-1 container mx-auto px-4 py-6 flex flex-col md:flex-row gap-6 min-w-0">
        <Sidebar />
        <main className="flex-1 bg-white rounded-xl border border-slate-200 p-4 md:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}

/** customerLayout.jsx adalah kerangka halaman pelanggan yang bagian pinggirnya selalu tetap (Navbar, Sidebar, Footer), sedangkan bagian tengahnya berganti-ganti sesuai halaman yang sedang dibuka. Tanpa Layout, Anda harus mengetik ulang <Navbar />, <Sidebar />, dan <Footer /> di semua halaman pelanggan (Beranda, Katalog, Detail Buku, Keranjang, Checkout, Riwayat Pesanan). Dengan Layout, kerangkanya cukup dibuat 1 kali, lalu React Router memakai <Outlet /> sebagai "lubang" tempat isi halaman yang aktif ditampilkan. */