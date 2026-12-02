import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

/**
 * Layout halaman publik (Navbar, Outlet konten utama, dan Footer).
 * Digunakan oleh halaman beranda, katalog, detail buku, keranjang, login, dan register.
 */
export default function PublicLayout() {
  return (
    // overflow-x-hidden dan min-w-0 mencegah konten melebar keluar layar HP
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-x-hidden">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6 min-w-0">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

/** publicLayout.jsx adalah kerangka halaman publik yang bagian pinggirnya selalu tetap (Navbar, Footer), sedangkan bagian tengahnya berganti-ganti sesuai halaman yang sedang dibuka. Tanpa Layout, Anda harus mengetik ulang <Navbar /> dan <Footer /> di semua halaman publik (Beranda, Katalog, Detail Buku, Keranjang, Login, Register). Dengan Layout, kerangkanya cukup dibuat 1 kali, lalu React Router memakai <Outlet /> sebagai "lubang" tempat isi halaman yang aktif ditampilkan. */
