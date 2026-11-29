import { useEffect, useState } from 'react';
import dashboardService from '../../services/dashboardService';
import formatCurrency from '../../utils/formatCurrency';
import Loading from '../../components/common/Loading';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_books: 0,
    total_orders: 0,
    pending_payments: 0,
    total_revenue: 0,
  });
  const [loading, setLoading] = useState(true);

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
