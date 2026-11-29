import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import paymentService from '../../services/paymentService';
import orderService from '../../services/orderService';
import PaymentMethod from '../../components/payment/PaymentMethod';
import PaymentInstruction from '../../components/payment/PaymentInstruction';
import PaymentProofUpload from '../../components/payment/PaymentProofUpload';
import PaymentStatus from '../../components/payment/PaymentStatus';

export default function Payment() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [method, setMethod] = useState('bca');
  const [order, setOrder] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState('pending');
  const [message, setMessage] = useState('');

  useEffect(() => {
    orderService
      .getById(orderId)
      .then((res) => {
        const orderData = res?.data || res;
        setOrder(orderData);
        if (orderData?.payment_status) {
          setStatus(orderData.payment_status);
        }
      })
      .catch(() => setOrder(null));
  }, [orderId]);

  const handleUpload = async (file) => {
    setUploading(true);
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('method', method);
      formData.append('proof', file);
      await paymentService.uploadProof(orderId, formData);
      setStatus('pending');
      const successMsg = 'Bukti pembayaran berhasil diunggah. Menunggu verifikasi admin.';
      setMessage(successMsg);
      toast.success(successMsg);
      setTimeout(() => navigate('/customer/orders'), 1500);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Gagal mengunggah bukti pembayaran.';
      setMessage(errMsg);
      toast.error(errMsg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pembayaran Pesanan #{orderId}</h1>
          {order?.order_number && (
            <p className="text-sm text-slate-500">Nomor Pesanan: {order.order_number}</p>
          )}
        </div>
        <PaymentStatus status={status} />
      </div>

      {message && <div className="p-3 rounded-lg bg-blue-50 text-blue-700 text-sm">{message}</div>}

      <PaymentMethod selected={method} onSelect={setMethod} />
      <PaymentInstruction
        method={method}
        totalAmount={order?.total_amount}
        orderNumber={order?.order_number}
      />
      <PaymentProofUpload onUpload={handleUpload} uploading={uploading} />
    </div>
  );
}
