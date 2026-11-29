import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import bookService from '../../services/bookService';
import useCart from '../../hooks/useCart';
import BookDetailInfo from '../../components/books/BookDetailInfo';
import Loading from '../../components/common/Loading';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    bookService
      .getById(id)
      .then((data) => setBook(data.data || data))
      .catch(() => setBook(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;

  if (!book) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-slate-600">Buku tidak ditemukan.</p>
        <Link to="/catalog" className="text-blue-600 hover:underline text-sm">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link to="/catalog" className="text-sm text-blue-600 hover:underline inline-block">
        &larr; Kembali ke Katalog
      </Link>
      <BookDetailInfo book={book} onAddToCart={addToCart} />
    </div>
  );
}
