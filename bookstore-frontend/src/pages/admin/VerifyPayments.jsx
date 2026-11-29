import { useState, useEffect } from 'react';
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
    await paymentService.verify(paymentId, status);
    loadPayments();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Verifikasi Pembayaran</h1>
      {loading ? <Loading /> : <PaymentVerification payments={payments} onVerify={handleVerify} />}
    </div>
  );
}
