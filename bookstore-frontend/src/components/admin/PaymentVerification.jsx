import PaymentStatus from '../payment/PaymentStatus';
import formatCurrency from '../../utils/formatCurrency';

export default function PaymentVerification({ payments = [], onVerify }) {
  if (payments.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        Tidak ada pembayaran yang perlu diverifikasi.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {payments.map((payment) => (
        <div
          key={payment.id}
          className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <p className="font-semibold text-slate-800">Pesanan #{payment.order_id}</p>
            <p className="text-sm text-slate-600">
              Total: {formatCurrency(payment.amount)} &bull; Metode: {payment.method}
            </p>
            <div className="mt-2">
              <PaymentStatus status={payment.status} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onVerify?.(payment.id, 'verified')}
              className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700"
            >
              Terima
            </button>
            <button
              type="button"
              onClick={() => onVerify?.(payment.id, 'rejected')}
              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700"
            >
              Tolak
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
