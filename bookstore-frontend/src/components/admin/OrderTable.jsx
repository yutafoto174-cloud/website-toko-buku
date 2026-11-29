import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';

export default function OrderTable({ orders = [], onUpdateStatus }) {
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
              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                Belum ada pesanan.
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-3 font-medium">#{order.id}</td>
                <td className="px-4 py-3">{order.user?.name || order.recipient_name || '-'}</td>
                <td className="px-4 py-3">{formatDate(order.created_at)}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(order.total_price)}</td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    onChange={(e) => onUpdateStatus?.(order.id, e.target.value)}
                    className="px-2 py-1 rounded border border-slate-300 text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Dibayar</option>
                    <option value="shipped">Dikirim</option>
                    <option value="completed">Selesai</option>
                    <option value="cancelled">Dibatalkan</option>
                  </select>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
