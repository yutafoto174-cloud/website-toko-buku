import { useState, useEffect } from 'react';
import dashboardService from '../../services/dashboardService';
import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';
import Loading from '../../components/common/Loading';

/**
 * Halaman laporan penjualan admin (route "/admin/reports").
 * Mengambil ringkasan total penjualan dan riwayat transaksi dari dashboardService.getSalesReport.
 */
export default function SalesReport() {
  const [report, setReport] = useState({ total_sales: 0, total_orders: 0, items: [] });
  const [loading, setLoading] = useState(true);

  // Memuat data laporan penjualan dari API saat halaman dibuka
  useEffect(() => {
    dashboardService
      .getSalesReport()
      .then((data) => setReport(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const items = report.items || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Laporan Penjualan</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Total Penjualan</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {formatCurrency(report.total_sales ?? 0)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Jumlah Transaksi</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{report.total_orders ?? 0}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">ID Pesanan</th>
              <th className="px-4 py-3">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-slate-500">
                  Belum ada data penjualan.
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">{formatDate(row.created_at)}</td>
                  <td className="px-4 py-3">#{row.id}</td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(row.total_price)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**SalesReport.jsx adalah halaman laporan penjualan untuk admin. Data laporan diambil dari dashboardService.getSalesReport() yang memanggil API backend. Data yang ditampilkan: total penjualan, jumlah transaksi, dan daftar transaksi dengan tanggal, ID pesanan, dan total harga.*/

/**SalesReport.jsx menggunakan useEffect untuk memuat data laporan saat halaman pertama kali dibuka, dan menampilkan komponen Loading saat data sedang dimuat. Setelah data berhasil diambil, ditampilkan dalam bentuk ringkasan dan tabel daftar transaksi. Error handling dilakukan dengan catch() pada promise, namun tidak menampilkan pesan error ke pengguna.*/