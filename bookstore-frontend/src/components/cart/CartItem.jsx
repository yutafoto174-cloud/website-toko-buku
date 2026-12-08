import formatCurrency from '../../utils/formatCurrency';
import CartQuantity from './CartQuantity';

/**
 * Baris satu item buku di halaman Cart (checkbox pilihan, cover, harga, pengubah jumlah, subtotal, dan tombol hapus).
 * @param {object} item - Data item keranjang dari CartContext.
 * @param {boolean} [selected=false] - Status apakah item dicentang untuk checkout.
 * @param {Function} [onToggleSelect] - Callback toggle checkbox item.
 * @param {Function} onUpdateQuantity - Callback ubah jumlah item.
 * @param {Function} onRemove - Callback hapus item dari keranjang.
 */
export default function CartItem({
  item,
  selected = false,
  onToggleSelect,
  onUpdateQuantity,
  onRemove,
}) {
  const book = item.book || item;
  const price = item.price ?? book.price ?? 0;

  return (
    <div
      className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
        selected
          ? 'bg-blue-50/40 border-blue-300'
          : 'bg-white border-slate-200'
      }`}
    >
      {/* Checkbox pemilihan buku untuk Selective Checkout */}
      <input
        type="checkbox"
        checked={selected}
        onChange={() => onToggleSelect?.(item.id)}
        aria-label={`Pilih ${book.title}`}
        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
      />
      <img
        src={book.cover_url || '/images/default-book.png'}
        alt={book.title}
        onError={(e) => {
          if (e.currentTarget.dataset.fallbackApplied) return;
          e.currentTarget.dataset.fallbackApplied = '1';
          e.currentTarget.src = '/images/default-book.png';
        }}
        className="w-16 h-22 object-cover rounded-lg bg-slate-100 shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-slate-800 truncate">{book.title}</h3>
        <p className="text-xs text-slate-500">{book.author}</p>
        <p className="text-sm font-bold text-blue-600 mt-1">{formatCurrency(price)}</p>
      </div>
      <CartQuantity
        quantity={item.quantity}
        max={book.stock || 99}
        onChange={(qty) => onUpdateQuantity(item.id, qty)}
      />
      <div className="text-right min-w-[90px]">
        <p className="font-semibold text-slate-900">{formatCurrency(price * item.quantity)}</p>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="text-xs text-red-600 hover:underline mt-1"
        >
          Hapus
        </button>
      </div>
    </div>
  );
}
