import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import paymentService from '../../services/paymentService';
import PaymentMethod from '../../components/payment/PaymentMethod';
import PaymentProofUpload from '../../components/payment/PaymentProofUpload';
import PaymentStatus from '../../components/payment/PaymentStatus';

export default function Payment() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [method, setMethod] = useState('bca');
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState('pending');
  const [message, setMessage] = useState('');

  const handleUpload = async (file) => {
    setUploading(true);
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('method', method);
      formData.append('proof', file);
      await paymentService.uploadProof(orderId, formData);
      setStatus('pending');
      setMessage('Bukti pembayaran berhasil diunggah. Menunggu verifikasi admin.');
      setTimeout(() => navigate('/customer/orders'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Gagal mengunggah bukti pembayaran.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Pembayaran Pesanan #{orderId}</h1>
        <PaymentStatus status={status} />
      </div>

      {message && <div className="p-3 rounded-lg bg-blue-50 text-blue-700 text-sm">{message}</div>}

      <PaymentMethod selected={method} onSelect={setMethod} />
      <PaymentProofUpload onUpload={handleUpload} uploading={uploading} />
    </div>
  );
}
