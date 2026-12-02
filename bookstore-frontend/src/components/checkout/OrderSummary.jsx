import formatCurrency from '../../utils/formatCurrency';

/**
 * Ringkasan daftar buku, ongkos kirim, dan total bayar pada halaman Checkout.
 * @param {Array} items - Daftar item dari CartContext.
 * @param {number} totalPrice - Subtotal harga item.
 * @param {number} [shippingCost=0] - Biaya ongkos kirim.
 */
export default function OrderSummary({ items = [], totalPrice = 0, shippingCost = 0 }) {
  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-5">
      <h2 className="font-semibold text-slate-800 mb-4">Ringkasan Pesanan</h2>
      <div className="space-y-3 divide-y divide-slate-200">
        {items.map((item) => {
          const book = item.book || item;
          const price = item.price ?? book.price ?? 0;
          return (
            <div key={item.id} className="pt-3 first:pt-0 flex justify-between text-sm">
              <div>
                <p className="font-medium text-slate-800">{book.title}</p>
                <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
              </div>
              <span className="font-medium text-slate-900">{formatCurrency(price * item.quantity)}</span>
            </div>
          );
        })}
      </div>
      <div className="border-t border-slate-200 mt-4 pt-4 space-y-2 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>{formatCurrency(totalPrice)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Ongkos Kirim</span>
          <span>{shippingCost > 0 ? formatCurrency(shippingCost) : 'Gratis'}</span>
        </div>
        <div className="flex justify-between font-bold text-slate-900 text-base pt-2">
          <span>Total Bayar</span>
          <span>{formatCurrency(totalPrice + shippingCost)}</span>
        </div>
      </div>
    </div>
  );
}
