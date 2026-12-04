
const statusStyles = {
  unpaid: 'bg-slate-100 text-slate-700',
  pending: 'bg-amber-100 text-amber-800',
  waiting_verification: 'bg-amber-100 text-amber-800',
  verified: 'bg-green-100 text-green-800',
  paid: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const statusLabels = {
  unpaid: 'Belum Dibayar',
  pending: 'Menunggu Verifikasi',
  waiting_verification: 'Menunggu Verifikasi',
  verified: 'Terverifikasi',
  paid: 'Lunas',
  rejected: 'Ditolak',
};

/**
 * Badge status pembayaran (Menunggu Verifikasi, Terverifikasi, Lunas, Ditolak).
 * Digunakan di halaman Payment, OrderDetail, MyOrders, dan VerifyPayments.
 * @param {string} [status='pending'] - Status pembayaran saat ini.
 */
export default function PaymentStatus({ status = 'pending' }) {
  const style =
    statusStyles[status] || 'bg-slate-100 text-slate-700';

  const label =
    statusLabels[status] || status;

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${style}`}
    >
      {label}
    </span>
  );
}
