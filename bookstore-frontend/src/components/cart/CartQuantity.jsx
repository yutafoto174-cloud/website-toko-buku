/**
 * Kontrol tombol tambah/kurang jumlah item keranjang dengan batas minimum 1 dan maksimum stok.
 * @param {number} quantity - Jumlah saat ini.
 * @param {number} [max=99] - Batas maksimum stok buku.
 * @param {Function} onChange - Callback saat jumlah berubah.
 */
export default function CartQuantity({ quantity = 1, max = 99, onChange }) {
  return (
    <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        disabled={quantity <= 1}
        className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 disabled:opacity-50"
      >
        -
      </button>
      <span className="px-3 py-1 text-sm font-medium text-slate-800">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 disabled:opacity-50"
      >
        +
      </button>
    </div>
  );
}
