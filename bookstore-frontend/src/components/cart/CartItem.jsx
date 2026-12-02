import formatCurrency from '../../utils/formatCurrency';
import CartQuantity from './CartQuantity';

/**
 * Baris satu item buku di halaman Cart (cover, harga, pengubah jumlah, subtotal, dan tombol hapus).
 * @param {object} item - Data item keranjang dari CartContext.
 * @param {Function} onUpdateQuantity - Callback ubah jumlah item.
 * @param {Function} onRemove - Callback hapus item dari keranjang.
 */
export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const book = item.book || item;
  const price = item.price ?? book.price ?? 0;

  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200">
      <img
        src={book.cover_url || '/images/default-book.png'}
        alt={book.title}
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
