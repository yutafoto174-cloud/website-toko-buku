import { Link } from 'react-router-dom';
import formatCurrency from '../../utils/formatCurrency';

/**
 * Kartu ringkasan total belanja di halaman Cart dengan tombol lanjut ke /customer/checkout.
 * @param {number} totalItems - Total jumlah buku terpilih.
 * @param {number} totalPrice - Subtotal harga buku terpilih.
 * @param {number} [selectedCount=0] - Jumlah baris item yang dicentang.
 * @param {number} [shippingCost=0] - Biaya pengiriman.
 */
export default function CartSummary({
  totalItems = 0,
  totalPrice = 0,
  selectedCount = 0,
  shippingCost = 0,
}) {
  const grandTotal = totalPrice + shippingCost;
  const canCheckout = selectedCount > 0 && totalItems > 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 h-fit">
      <h2 className="font-semibold text-slate-800 mb-4">Ringkasan Belanja</h2>
      <div className="space-y-2 text-sm text-slate-600">
        <div className="flex justify-between">
          <span>Total Item Dipilih</span>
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
      {canCheckout ? (
        <Link
          to="/customer/checkout"
          className="mt-5 block w-full text-center py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
        >
          Lanjut ke Checkout ({selectedCount})
        </Link>
      ) : (
        <div className="mt-5 space-y-2">
          <button
            type="button"
            disabled
            className="block w-full text-center py-2.5 rounded-lg bg-slate-200 text-slate-500 font-medium cursor-not-allowed"
          >
            Lanjut ke Checkout
          </button>
          <p className="text-xs text-amber-600 text-center">
            Pilih minimal 1 buku untuk melanjutkan ke checkout.
          </p>
        </div>
      )}
    </div>
  );
}
