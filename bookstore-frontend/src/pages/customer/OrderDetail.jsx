import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';
import Loading from '../../components/common/Loading';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getById(id)
      .then((data) => setOrder(data.data || data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;

  if (!order) {
    return <p className="text-slate-500">Detail pesanan tidak ditemukan.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Detail Pesanan #{order.id}</h1>
        <Link to="/customer/orders" className="text-sm text-blue-600 hover:underline">
          &larr; Kembali
        </Link>
      </div>
      <div className="text-sm text-slate-600 space-y-1">
        <p>Tanggal: {formatDate(order.created_at)}</p>
        <p>Status: <strong className="capitalize">{order.status}</strong></p>
        <p>Total: <strong>{formatCurrency(order.total_price)}</strong></p>
      </div>
      {order.status === 'pending' && (
        <Link
          to={`/customer/payment/${order.id}`}
          className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
        >
          Bayar Sekarang
        </Link>
      )}
    </div>
  );
}
