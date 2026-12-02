import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import orderService from '../../services/orderService';
import OrderTable from '../../components/admin/OrderTable';
import Loading from '../../components/common/Loading';

/**
 * Halaman manajemen pesanan admin (route "/admin/orders").
 * Mengambil seluruh pesanan via React Query (orderService.getAllOrders) dan menampilkan OrderTable.
 */
export default function ManageOrders() {
  const queryClient = useQueryClient();
  const [updatingId, setUpdatingId] = useState(null);

  const {
    data: ordersResponse,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: () => orderService.getAllOrders(),
  });

  const orders = Array.isArray(ordersResponse)
    ? ordersResponse
    : ordersResponse?.data || [];

  // Memperbarui status pesanan via orderService dengan feedback loading langsung
  const handleUpdateStatus = async (id, status) => {
    setUpdatingId(id);
    const toastId = toast.loading('Memperbarui status pesanan...');
    try {
      await orderService.updateStatus(id, status);

      toast.success(
        'Status pesanan berhasil diperbarui.',
        { id: toastId }
      );

      queryClient.invalidateQueries({
        queryKey: ['admin', 'orders'],
      });

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        'Gagal memperbarui status pesanan.',
        { id: toastId }
      );

      queryClient.invalidateQueries({
        queryKey: ['admin', 'orders'],
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-bold text-slate-900">
        Kelola Pesanan
      </h1>

      {isLoading ? (

        <Loading />

      ) : isError ? (

        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          Gagal memuat data pesanan. Silakan coba lagi.
        </p>

      ) : (

        <OrderTable
          orders={orders}
          updatingId={updatingId}
          onUpdateStatus={handleUpdateStatus}
        />

      )}

    </div>
  );
}

/**ManageOrders.jsx adalah halaman admin untuk menampilkan daftar pesanan, mengubah status pesanan, dan menampilkan detail pesanan. Data pesanan diambil dari API backend melalui orderService.getAllOrders(). Mutasi status pesanan dilakukan melalui orderService.updateStatus(). Error handling dan feedback pengguna dilakukan melalui toast notifications. OrderTable digunakan untuk menampilkan tabel daftar pesanan dengan tombol aksi untuk mengubah status.*/

/**ManageOrders.jsx menggunakan React Query untuk mengambil data pesanan admin, menampilkan tabel daftar pesanan, dan menyediakan fungsi untuk memperbarui status pesanan. Error handling dan feedback pengguna dilakukan melalui toast notifications. Paginasi dan filter kategori juga didukung.*/