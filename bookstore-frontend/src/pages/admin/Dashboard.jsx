import { useEffect, useState } from 'react';
import dashboardService from '../../services/dashboardService';
import formatCurrency from '../../utils/formatCurrency';
import Loading from '../../components/common/Loading';

/**
 * Halaman dashboard utama admin (route "/admin").
 * Mengambil ringkasan statistik toko (buku, pesanan, pembayaran, pendapatan) dari dashboardService.getAdminSummary.
 */
export default function Dashboard() {
  const [stats, setStats] = useState({
    total_books: 0,
    total_orders: 0,
    pending_payments: 0,
    total_revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  // Memuat statistik ringkasan admin saat halaman pertama kali dibuka
  useEffect(() => {
    dashboardService
      .getAdminSummary()
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Total Buku</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total_books ?? 0}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Total Pesanan</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total_orders ?? 0}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Pembayaran Menunggu</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pending_payments ?? 0}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Total Pendapatan</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {formatCurrency(stats.total_revenue ?? 0)}
          </p>
        </div>
      </div>
    </div>
  );
}


/**Dashboard.jsx adalah halaman ringkasan statistik toko untuk admin. Data statistik diambil dari dashboardService.getAdminSummary() yang memanggil API backend. Data yang ditampilkan: total buku, total pesanan, jumlah pembayaran menunggu, dan total pendapatan.*/

/**Dashboard.jsx menggunakan useEffect untuk memuat data statistik saat halaman pertama kali dibuka, dan menampilkan komponen Loading saat data sedang dimuat. Setelah data berhasil diambil, ditampilkan dalam bentuk kartu ringkas (card) dengan informasi yang relevan.*/

/**Dashboard.jsx menggunakan formatCurrency untuk menampilkan total pendapatan dalam format mata uang yang sesuai. Jika terjadi kesalahan saat mengambil data, halaman tetap menampilkan 0 sebagai nilai default.*/

/**Layouts = bingkai luarnya (Navbar, Sidebar, Footer).
Components = potongan-potongan kecilnya (kartu buku, modal, form, tabel).
Pages = isi utama di tengah (<Outlet />) yang merakit komponen-komponen tersebut sekaligus menghubungkannya ke data backend (lewat Hooks, Context, atau Services).*/