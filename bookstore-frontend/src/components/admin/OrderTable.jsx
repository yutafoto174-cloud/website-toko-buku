import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';

// Pemetaan transisi status pesanan yang diizinkan untuk dropdown admin
const nextStatuses = {
  pending: [
    { value: 'pending', label: 'Menunggu pembayaran' },
    { value: 'cancelled', label: 'Batalkan pesanan' },
  ],

  paid: [
    { value: 'paid', label: 'Sudah dibayar' },
    { value: 'shipped', label: 'Kirim pesanan' },
  ],

  shipped: [
    { value: 'shipped', label: 'Sedang dikirim' },
    { value: 'completed', label: 'Selesaikan pesanan' },
  ],

  completed: [
    { value: 'completed', label: 'Selesai' },
  ],

  cancelled: [
    { value: 'cancelled', label: 'Dibatalkan' },
  ],
};

/**
 * Tabel daftar pesanan untuk admin (digunakan oleh halaman ManageOrders).
 * Memanggil callback onUpdateStatus(orderId, status) saat status diubah.
 */
export default function OrderTable({
  orders = [],
  updatingId = null,
  onUpdateStatus,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <table className="w-full text-sm text-left">

        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th className="px-4 py-3">ID Pesanan</th>
            <th className="px-4 py-3">Pelanggan</th>
            <th className="px-4 py-3">Tanggal</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200">

          {orders.length === 0 ? (

            <tr>
              <td
                colSpan={5}
                className="px-4 py-8 text-center text-slate-500"
              >
                Belum ada pesanan.
              </td>
            </tr>

          ) : (

            orders.map((order) => {

              const currentStatus =
                order.status || order.order_status;

              return (
                <tr key={order.id}>

                  <td className="px-4 py-3 font-medium">
                    #{order.order_number || order.id}
                  </td>

                  <td className="px-4 py-3">
                    {order.user?.name ||
                      order.recipient_name ||
                      '-'}
                  </td>

                  <td className="px-4 py-3">
                    {formatDate(order.created_at)}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {formatCurrency(
                      order.total_price ?? order.total_amount
                    )}
                  </td>

                  <td className="px-4 py-3">

                    {/* Nonaktifkan dropdown saat baris ini sedang diproses atau status sudah final */}
                    <select
                      value={currentStatus}
                      onChange={(event) =>
                        onUpdateStatus?.(
                          order.id,
                          event.target.value
                        )
                      }
                      disabled={
                        updatingId === order.id ||
                        ['completed', 'cancelled'].includes(currentStatus)
                      }
                      className="px-2 py-1 rounded border border-slate-300 text-xs disabled:bg-slate-100"
                    >

                      {(nextStatuses[currentStatus] || [])
                        .map((status) => (

                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.label}
                          </option>

                        ))}

                    </select>

                  </td>
                </tr>
              );
            })
          )}

        </tbody>
      </table>
    </div>
  );
}