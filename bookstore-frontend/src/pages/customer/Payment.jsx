
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import paymentService from '../../services/paymentService';
import orderService from '../../services/orderService';
import PaymentMethod from '../../components/payment/PaymentMethod';
import PaymentInstruction from '../../components/payment/PaymentInstruction';
import PaymentProofUpload from '../../components/payment/PaymentProofUpload';
import PaymentStatus from '../../components/payment/PaymentStatus';
import Loading from '../../components/common/Loading';

/**
 * Halaman pembayaran pesanan pelanggan (route "/customer/payment/:orderId").
 * Memuat detail pesanan via orderService.getById dan mengunggah bukti transfer via paymentService.uploadProof.
 */
export default function Payment() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [method, setMethod] = useState('bca');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  // Ambil data pesanan untuk menentukan metode dan status pembayaran saat ini
  useEffect(() => {
    let active = true;

    orderService
      .getById(orderId)
      .then((res) => {
        if (active) {
          setOrder(res?.data || res);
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
  }, [orderId]);

  const paymentStatus =
    order?.payment?.status || order?.payment_status || 'unpaid';

  const orderStatus =
    order?.order_status || order?.status || 'pending';

  const hasPaymentProof = Boolean(
    order?.payment?.proof_image || order?.payment?.proof_url
  );

  const isPaid =
    paymentStatus === 'verified' ||
    paymentStatus === 'paid' ||
    order?.payment_status === 'paid';

  const isWaitingVerification =
    paymentStatus === 'pending' && hasPaymentProof;

  const isRejected =
    paymentStatus === 'rejected' ||
    order?.payment_status === 'rejected';

  const isCancelled = orderStatus === 'cancelled';

  const canUpload =
    !loading &&
    order &&
    !uploading &&
    !isPaid &&
    !isWaitingVerification &&
    !isCancelled &&
    // Pesanan baru dari CheckoutService berstatus payment_status='pending' tanpa bukti bayar,
    // sehingga tetap harus diizinkan mengunggah bukti pembayaran selama belum ada proof.
    (paymentStatus === 'unpaid' ||
      paymentStatus === 'rejected' ||
      !hasPaymentProof);

  // Mengunggah file bukti pembayaran ke API (multipart) dan memperbarui status tampilan
  const handleUpload = async (file) => {
    if (!canUpload) {
      toast.error('Pesanan ini tidak menerima pembayaran saat ini.');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('method', method);
      formData.append('proof', file);

      await paymentService.uploadProof(orderId, formData);

      setMessage(
        'Bukti pembayaran berhasil diunggah. Menunggu verifikasi admin.'
      );

      toast.success(
        'Bukti pembayaran berhasil diunggah. Menunggu verifikasi admin.'
      );

      // Perbarui status lokal agar formulir langsung tidak bisa digunakan lagi.
      setOrder((previous) => ({
        ...previous,
        payment_status: 'pending',
        payment: {
          ...(previous.payment || {}),
          status: 'pending',
          proof_image: 'uploaded',
        },
      }));
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        'Gagal mengunggah bukti pembayaran.';

      setMessage(errMsg);
      toast.error(errMsg);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <p className="text-slate-600">
          Pesanan tidak ditemukan atau tidak dapat diakses.
        </p>

        <Link
          to="/customer/orders"
          className="text-blue-600 hover:underline"
        >
          Kembali ke pesanan
        </Link>
      </div>
    );
  }

  if (isCancelled) {
    return (
      <div className="max-w-2xl space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Pesanan Dibatalkan
        </h1>

        <p className="text-slate-600">
          Pesanan ini sudah dibatalkan sehingga tidak dapat menerima pembayaran.
        </p>

        <Link
          to="/customer/orders"
          className="text-blue-600 hover:underline"
        >
          Kembali ke pesanan
        </Link>
      </div>
    );
  }

  if (isPaid) {
    return (
      <div className="max-w-2xl space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Pembayaran Sudah Lunas
        </h1>

        <PaymentStatus status="paid" />

        <p className="text-slate-600">
          Pembayaran pesanan #{orderId} sudah diverifikasi.
          Kamu tidak perlu melakukan pembayaran kembali.
        </p>

        <Link
          to={`/customer/orders/${orderId}`}
          className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm"
        >
          Lihat Detail Pesanan
        </Link>
      </div>
    );
  }

  if (isWaitingVerification) {
    return (
      <div className="max-w-2xl space-y-5">
        <h1 className="text-2xl font-bold text-slate-900">
          Menunggu Verifikasi Pembayaran
        </h1>

        <PaymentStatus status="pending" />

        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
          <h2 className="font-semibold text-amber-800">
            Bukti Pembayaran Sudah Dikirim
          </h2>

          <p className="text-sm text-amber-700 mt-1">
            Bukti pembayaran untuk pesanan #{orderId} sedang diperiksa oleh
            admin. Kamu tidak perlu mengunggah bukti atau membayar kembali.
          </p>
        </div>

        {order.payment?.proof_url && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">
              Bukti pembayaran yang telah dikirim:
            </p>

            <a
              href={order.payment.proof_url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 text-sm hover:underline"
            >
              Lihat bukti pembayaran
            </a>
          </div>
        )}

        <Link
          to={`/customer/orders/${orderId}`}
          className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm"
        >
          Lihat Detail Pesanan
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Pembayaran Pesanan #{orderId}
          </h1>

          {order.order_number && (
            <p className="text-sm text-slate-500">
              Nomor Pesanan: {order.order_number}
            </p>
          )}
        </div>

        {/* Tampilkan 'Belum Dibayar' jika bukti pembayaran belum diunggah */}
        <PaymentStatus
          status={
            isRejected
              ? 'rejected'
              : hasPaymentProof
                ? 'waiting_verification'
                : 'unpaid'
          }
        />
      </div>

      {isRejected && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200">
          <h2 className="font-semibold text-red-800">
            Pembayaran Sebelumnya Ditolak
          </h2>

          <p className="text-sm text-red-700 mt-1">
            Silakan periksa kembali bukti pembayaran dan unggah bukti yang
            benar.
          </p>
        </div>
      )}

      {message && (
        <div className="p-3 rounded-lg bg-blue-50 text-blue-700 text-sm">
          {message}
        </div>
      )}

      {canUpload ? (
        <>
          <PaymentMethod
            selected={method}
            onSelect={setMethod}
          />

          <PaymentInstruction
            method={method}
            totalAmount={order.total_amount}
            orderNumber={order.order_number}
          />

          <PaymentProofUpload
            onUpload={handleUpload}
            uploading={uploading}
          />
        </>
      ) : (
        <p className="text-sm text-red-600">
          Pembayaran tidak dapat dilakukan untuk pesanan ini.
        </p>
      )}
    </div>
  );
}
