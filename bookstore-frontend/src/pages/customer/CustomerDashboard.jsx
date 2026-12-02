import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import dashboardService from '../../services/dashboardService';
import Loading from '../../components/common/Loading';

/**
 * Halaman ringkasan akun pelanggan (route "/customer").
 * Mengambil data user dari AuthContext dan statistik pesanan dari dashboardService.getCustomerSummary.
 */
export default function CustomerDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ total_orders: 0, pending_payments: 0 });
  const [loading, setLoading] = useState(true);

  // Memuat ringkasan jumlah pesanan & tagihan tertunda saat halaman dibuka
  useEffect(() => {
    dashboardService
      .getCustomerSummary()
      .then((data) => setSummary(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Selamat datang, {user?.name || 'Pelanggan'}</h1>
        <p className="text-sm text-slate-500">Ringkasan aktivitas belanja Anda.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-blue-50 border border-blue-100">
          <p className="text-sm text-blue-700">Total Pesanan</p>
          <p className="text-3xl font-bold text-blue-900 mt-1">{summary.total_orders ?? 0}</p>
        </div>
        <div className="p-5 rounded-xl bg-amber-50 border border-amber-100">
          <p className="text-sm text-amber-700">Menunggu Pembayaran</p>
          <p className="text-3xl font-bold text-amber-900 mt-1">{summary.pending_payments ?? 0}</p>
        </div>
      </div>
      <div>
        <Link to="/catalog" className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">
          Belanja Buku Sekarang
        </Link>
      </div>
    </div>
  );
}
