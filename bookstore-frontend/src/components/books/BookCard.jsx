import { Link } from 'react-router-dom';
import formatCurrency from '../../utils/formatCurrency';
import { createBookSlug } from '../../utils/slugify';

/**
 * Kartu ringkas satu buku pada grid katalog dan beranda.
 * Menggunakan createBookSlug agar URL detail buku user-friendly (/books/1-clean-code).
 * @param {object} book - Objek data buku.
 * @param {Function} [onAddToCart] - Callback opsional untuk menambah buku ke keranjang.
 */
export default function BookCard({ book, onAddToCart }) {
  // Bentuk slug URL buku agar deskriptif sekaligus tetap membawa ID untuk fetch API
  const bookUrl = `/books/${createBookSlug(book)}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition">
      <Link to={bookUrl} className="block aspect-[3/4] bg-slate-100 overflow-hidden">
        {/* Lazy loading & fallback otomatis jika gambar gagal dimuat */}
        <img
          src={book.cover_url || '/images/default-book.png'}
          alt={book.title}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            if (e.currentTarget.dataset.fallbackApplied) return;
            e.currentTarget.dataset.fallbackApplied = '1';
            e.currentTarget.src = '/images/default-book.png';
          }}
          className="w-full h-full object-cover"
        />
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <span className="text-xs text-blue-600 font-medium mb-1">
          {book.category?.name || 'Umum'}
        </span>
        <Link to={bookUrl} className="font-semibold text-slate-800 hover:text-blue-600 line-clamp-2">
          {book.title}
        </Link>
        <p className="text-xs text-slate-500 mt-1">{book.author}</p>
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="font-bold text-slate-900">{formatCurrency(book.price)}</span>
          {onAddToCart && (
            <button
              type="button"
              onClick={() => onAddToCart(book)}
              disabled={book.stock <= 0}
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:bg-slate-300"
            >
              {book.stock > 0 ? '+ Keranjang' : 'Habis'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// bookstore-frontend/src/components/books/BookCard.jsx adalah komponen React yang menampilkan kartu ringkas satu buku pada grid katalog dan beranda. Kartu ini menampilkan gambar sampul, judul, penulis, kategori, harga, dan tombol untuk menambah buku ke keranjang jika tersedia. URL detail buku dibuat user-friendly menggunakan createBookSlug agar mudah dibaca dan diingat.