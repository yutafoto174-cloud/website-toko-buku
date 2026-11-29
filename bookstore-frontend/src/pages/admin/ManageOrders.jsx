import { useState, useEffect } from 'react';
import orderService from '../../services/orderService';
import OrderTable from '../../components/admin/OrderTable';
import Loading from '../../components/common/Loading';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    orderService
      .getAllOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    await orderService.updateStatus(id, status);
    loadOrders();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Kelola Pesanan</h1>
      {loading ? <Loading /> : <OrderTable orders={orders} onUpdateStatus={handleUpdateStatus} />}
    </div>
  );
}
