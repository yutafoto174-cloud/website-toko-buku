import { Link } from 'react-router-dom';
import formatCurrency from '../../utils/formatCurrency';

export default function BookCard({ book, onAddToCart }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition">
      <Link to={`/books/${book.id}`} className="block aspect-[3/4] bg-slate-100 overflow-hidden">
        <img
          src={book.cover_url || '/images/default-book.png'}
          alt={book.title}
          className="w-full h-full object-cover"
        />
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <span className="text-xs text-blue-600 font-medium mb-1">
          {book.category?.name || 'Umum'}
        </span>
        <Link to={`/books/${book.id}`} className="font-semibold text-slate-800 hover:text-blue-600 line-clamp-2">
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
