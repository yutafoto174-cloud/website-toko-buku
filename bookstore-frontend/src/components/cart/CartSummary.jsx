import { Link } from 'react-router-dom';
import formatCurrency from '../../utils/formatCurrency';

/**
 * Kartu ringkasan total belanja di halaman Cart dengan tombol lanjut ke /customer/checkout.
 * @param {number} totalItems - Total jumlah buku.
 * @param {number} totalPrice - Subtotal harga buku.
 * @param {number} [shippingCost=0] - Biaya pengiriman.
 */
export default function CartSummary({ totalItems = 0, totalPrice = 0, shippingCost = 0 }) {
  const grandTotal = totalPrice + shippingCost;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 h-fit">
      <h2 className="font-semibold text-slate-800 mb-4">Ringkasan Belanja</h2>
      <div className="space-y-2 text-sm text-slate-600">
        <div className="flex justify-between">
          <span>Total Item</span>
          <span>{totalItems} buku</span>
        </div>
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(totalPrice)}</span>
        </div>
        <div className="flex justify-between">
          <span>Ongkos Kirim</span>
          <span>{shippingCost > 0 ? formatCurrency(shippingCost) : 'Gratis'}</span>
        </div>
      </div>
      <div className="border-t border-slate-200 mt-4 pt-4 flex justify-between font-bold text-slate-900">
        <span>Total</span>
        <span>{formatCurrency(grandTotal)}</span>
      </div>
      <Link
        to="/customer/checkout"
        className="mt-5 block w-full text-center py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
      >
        Lanjut ke Checkout
      </Link>
    </div>
  );
}
