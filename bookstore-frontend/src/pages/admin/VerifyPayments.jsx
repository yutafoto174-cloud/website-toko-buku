import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import paymentService from '../../services/paymentService';
import PaymentVerification from '../../components/admin/PaymentVerification';
import Loading from '../../components/common/Loading';

export default function VerifyPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPayments = () => {
    setLoading(true);
    paymentService
      .getPendingPayments()
      .then((data) => setPayments(Array.isArray(data) ? data : data.data || []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handleVerify = async (paymentId, status) => {
    try {
      await paymentService.verify(paymentId, status);
      toast.success(status === 'verified' ? 'Pembayaran berhasil diterima!' : 'Pembayaran ditolak.');
      loadPayments();
    } catch {
      toast.error('Gagal memproses verifikasi pembayaran.');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Verifikasi Pembayaran</h1>
      {loading ? <Loading /> : <PaymentVerification payments={payments} onVerify={handleVerify} />}
    </div>
  );
}
