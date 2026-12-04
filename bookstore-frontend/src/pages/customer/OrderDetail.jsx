
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';
import Loading from '../../components/common/Loading';
import PaymentStatus from '../../components/payment/PaymentStatus';

/**
 * Halaman detail pesanan pelanggan (route "/customer/orders/:id").
 * Mengambil detail item & status pembayaran via orderService.getById serta menampilkan tombol bayar jika relevan.
 */
export default function OrderDetail() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ambil detail pesanan dari API; flag active mencegah setState setelah komponen unmount
  useEffect(() => {
    let active = true;

    setLoading(true);

    orderService
      .getById(id)
      .then((data) => {
        if (active) {
          setOrder(data.data || data);
        }
      })
      .catch(() => {
        if (active) {
          setOrder(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loading />;

  if (!order) {
    return (
      <p className="text-slate-500">
        Detail pesanan tidak ditemukan.
      </p>
    );
  }

  // Status pembayaran dan status pesanan berbeda.
  const paymentStatus =
    order.payment?.status || order.payment_status || 'pending';

  const orderStatus =
    order.order_status || order.status || 'pending';

  const hasPaymentProof = Boolean(
    order.payment?.proof_image || order.payment?.proof_url
  );

  const isVerified =
    paymentStatus === 'verified' ||
    paymentStatus === 'paid' ||
    order.payment_status === 'paid';

  const isWaitingVerification =
    paymentStatus === 'pending' && hasPaymentProof;

  const isRejected =
    paymentStatus === 'rejected' ||
    order.payment_status === 'rejected';

  const canPay =
    orderStatus === 'pending' &&
    !isVerified &&
    !isWaitingVerification &&
    (!order.payment || isRejected);

  const orderStatusLabels = {
    pending: 'Menunggu Pembayaran',
    paid: 'Sudah Dibayar',
    shipped: 'Sedang Dikirim',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">
          Detail Pesanan #{order.id}
        </h1>

        <Link
          to="/customer/orders"
          className="text-sm text-blue-600 hover:underline"
        >
          &larr; Kembali
        </Link>
      </div>

      <div className="text-sm text-slate-600 space-y-2">
        <p>
          Tanggal: {formatDate(order.created_at)}
        </p>

        <p>
          Status Pesanan:{' '}
          <strong className="capitalize">
            {orderStatusLabels[orderStatus] || orderStatus}
          </strong>
        </p>

        <div className="flex items-center gap-2 flex-wrap">
          <span>Status Pembayaran:</span>
          {/* Tampilkan 'Belum Dibayar' jika bukti pembayaran belum pernah diunggah */}
          <PaymentStatus
            status={
              !hasPaymentProof && paymentStatus === 'pending'
                ? 'unpaid'
                : paymentStatus
            }
          />
        </div>

        <p>
          Total:{' '}
          <strong>
            {formatCurrency(order.total_price)}
          </strong>
        </p>
      </div>

      {order.items?.length > 0 && (
        <div className="border border-slate-200 rounded-lg p-4 space-y-3">
          <h2 className="font-semibold text-slate-800">
            Buku yang Dibeli
          </h2>

          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between gap-4 text-sm"
            >
              <span>
                {item.book?.title || item.book_title || 'Buku'}
                {' '}x {item.quantity}
              </span>

              <span>
                {formatCurrency(item.subtotal || item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      )}

      {isWaitingVerification && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
          <h2 className="font-semibold text-amber-800">
            Bukti Pembayaran Berhasil Dikirim
          </h2>

          <p className="text-sm text-amber-700 mt-1">
            Pembayaran kamu sedang menunggu verifikasi admin.
          </p>
        </div>
      )}

      {isVerified && (
        <div className="p-4 rounded-lg bg-green-50 border border-green-200">
          <h2 className="font-semibold text-green-800">
            Pembayaran Berhasil
          </h2>

          <p className="text-sm text-green-700 mt-1">
            Pembayaran pesanan ini sudah dikonfirmasi.
          </p>
        </div>
      )}

      {isRejected && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200">
          <h2 className="font-semibold text-red-800">
            Bukti Pembayaran Ditolak
          </h2>

          <p className="text-sm text-red-700 mt-1">
            Silakan periksa kembali bukti pembayaran dan kirim ulang.
          </p>
        </div>
      )}

      {canPay && (
        <Link
          to={`/customer/payment/${order.id}`}
          className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          {isRejected ? 'Kirim Ulang Bukti Pembayaran' : 'Bayar Sekarang'}
        </Link>
      )}
    </div>
  );
}
