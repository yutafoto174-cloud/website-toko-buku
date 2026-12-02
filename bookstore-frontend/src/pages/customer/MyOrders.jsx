import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';
import Loading from '../../components/common/Loading';

/**
 * Halaman daftar riwayat pesanan pelanggan (route "/customer/orders").
 * Mengambil data pesanan milik user aktif melalui orderService.getMyOrders.
 */
export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ambil daftar pesanan user dari API saat komponen dimount
  useEffect(() => {
    orderService
      .getMyOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Pesanan Saya</h1>
      {orders.length === 0 ? (
        <p className="text-slate-500 text-sm">Anda belum memiliki pesanan.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-slate-800">Pesanan #{order.id}</p>
                <p className="text-xs text-slate-500">{formatDate(order.created_at)}</p>
                <p className="text-sm font-medium text-blue-600 mt-1">
                  {formatCurrency(order.total_price)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium capitalize">
                  {order.status}
                </span>
                <Link
                  to={`/customer/orders/${order.id}`}
                  className="text-sm text-blue-600 hover:underline font-medium"
                >
                  Detail
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
