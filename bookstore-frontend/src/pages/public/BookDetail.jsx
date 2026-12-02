import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import bookService from '../../services/bookService';
import useCart from '../../hooks/useCart';
import { createBookSlug, extractIdFromSlug } from '../../utils/slugify';
import BookDetailInfo from '../../components/books/BookDetailInfo';
import Loading from '../../components/common/Loading';

/**
 * Halaman detail buku publik (route "/books/:slug").
 * Mendukung URL slug (/books/1-clean-code) maupun URL ID lama (/books/1) dengan redirect otomatis.
 */
export default function BookDetail() {
  // Ambil parameter :slug dari URL lalu ekstrak ID numeriknya untuk memanggil API
  const { slug } = useParams();
  const navigate = useNavigate();
  const bookId = extractIdFromSlug(slug);
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  // Ambil detail buku berdasarkan ID, perbarui judul tab browser, dan redirect jika URL belum slug kanonik
  useEffect(() => {
    if (!bookId) {
      setBook(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    bookService
      .getById(bookId)
      .then((data) => {
        const bookData = data.data || data;
        setBook(bookData);

        // Perbarui judul tab browser sesuai judul buku yang sedang dibuka
        if (bookData?.title) {
          document.title = `${bookData.title} — PustakaKu`;
        }

        // Redirect otomatis dari URL lama (/books/1) ke URL slug deskriptif (/books/1-clean-code)
        const canonicalSlug = createBookSlug(bookData);
        if (canonicalSlug && slug !== canonicalSlug) {
          navigate(`/books/${canonicalSlug}`, { replace: true });
        }
      })
      .catch(() => setBook(null))
      .finally(() => setLoading(false));

    // Kembalikan judul tab default saat pengguna meninggalkan halaman detail buku
    return () => {
      document.title = 'Toko Buku Online';
    };
  }, [bookId, slug, navigate]);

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
