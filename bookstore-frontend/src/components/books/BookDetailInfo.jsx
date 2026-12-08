import formatCurrency from '../../utils/formatCurrency';

/**
 * Tampilan informasi lengkap buku pada halaman BookDetail (cover, penulis, harga, stok, sinopsis).
 * @param {object} book - Data detail buku.
 * @param {Function} [onAddToCart] - Callback tambah ke keranjang.
 */
export default function BookDetailInfo({ book, onAddToCart }) {
  if (!book) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden">
        <img
          src={book.cover_url || '/images/default-book.png'}
          alt={book.title}
          onError={(e) => {
            if (e.currentTarget.dataset.fallbackApplied) return;
            e.currentTarget.dataset.fallbackApplied = '1';
            e.currentTarget.src = '/images/default-book.png';
          }}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="md:col-span-2 flex flex-col">
        <span className="text-sm font-medium text-blue-600 mb-1">
          {book.category?.name || 'Umum'}
        </span>
        <h1 className="text-2xl font-bold text-slate-900">{book.title}</h1>
        <p className="text-slate-600 mt-1">Penulis: {book.author}</p>
        {book.publisher && <p className="text-sm text-slate-500">Penerbit: {book.publisher}</p>}

        <div className="text-2xl font-bold text-blue-600 mt-4">
          {formatCurrency(book.price)}
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Stok tersedia: <span className="font-semibold text-slate-800">{book.stock ?? 0}</span>
        </p>

        <div className="mt-6 border-t border-slate-200 pt-4">
          <h2 className="font-semibold text-slate-800 mb-2">Sinopsis</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {book.description || 'Deskripsi buku belum tersedia.'}
          </p>
        </div>

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={() => onAddToCart?.(book)}
            disabled={book.stock <= 0}
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-slate-300"
          >
            {book.stock > 0 ? 'Tambah ke Keranjang' : 'Stok Habis'}
          </button>
        </div>
      </div>
    </div>
  );
}
