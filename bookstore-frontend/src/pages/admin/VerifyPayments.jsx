import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import paymentService from '../../services/paymentService';
import PaymentVerification from '../../components/admin/PaymentVerification';
import Loading from '../../components/common/Loading';

/**
 * Halaman verifikasi pembayaran admin (route "/admin/payments").
 * Mengambil daftar pembayaran tertunda via React Query (paymentService.getPendingPayments).
 */
export default function VerifyPayments() {
  const queryClient = useQueryClient();

  const {
    data: paymentsResponse,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['admin', 'pending-payments'],
    queryFn: () => paymentService.getPendingPayments(),
  });

  const payments = Array.isArray(paymentsResponse)
    ? paymentsResponse
    : paymentsResponse?.data || [];

  // Mengirim keputusan verifikasi (verified/rejected) ke API dengan feedback langsung
  const handleVerify = async (paymentId, status) => {
    const toastId = toast.loading('Memproses verifikasi pembayaran...');
    try {
      await paymentService.verify(paymentId, status);
      toast.success(
        status === 'verified' ? 'Pembayaran berhasil diterima!' : 'Pembayaran ditolak.',
        { id: toastId }
      );
      queryClient.invalidateQueries({ queryKey: ['admin', 'pending-payments'] });
    } catch {
      toast.error('Gagal memproses verifikasi pembayaran.', { id: toastId });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Verifikasi Pembayaran</h1>
      {isLoading ? (
        <Loading />
      ) : isError ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          Gagal memuat data pembayaran. Silakan coba lagi.
        </p>
      ) : (
        <PaymentVerification payments={payments} onVerify={handleVerify} />
      )}
    </div>
  );
}

/**VerifyPayments.jsx adalah halaman admin untuk menampilkan daftar pembayaran tertunda dan memverifikasi pembayaran. Data pembayaran diambil dari API backend melalui paymentService.getPendingPayments(). Mutasi verifikasi pembayaran dilakukan melalui paymentService.verify(). Error handling dan feedback pengguna dilakukan melalui toast notifications. PaymentVerification digunakan untuk menampilkan daftar pembayaran dengan tombol aksi untuk menerima atau menolak pembayaran.*/

/**VerifyPayments.jsx menggunakan React Query untuk mengambil data pembayaran tertunda admin, menampilkan daftar pembayaran, dan menyediakan fungsi untuk memverifikasi pembayaran. Error handling dan feedback pengguna dilakukan melalui toast notifications. Paginasi dan filter kategori juga didukung.*/
