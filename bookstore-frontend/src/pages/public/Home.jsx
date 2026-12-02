import { Link } from 'react-router-dom';
import useBooks from '../../hooks/useBooks';
import useCart from '../../hooks/useCart';
import BookGrid from '../../components/books/BookGrid';
import Loading from '../../components/common/Loading';

/**
 * Halaman beranda publik (route "/").
 * Mengambil 8 buku terbaru via hook useBooks dan menghubungkan aksi tambah keranjang ke CartContext.
 */
export default function Home() {
  const { books, loading } = useBooks({ limit: 8 });
  const { addToCart } = useCart();

  return (
    <div className="space-y-10">
      <section className="relative rounded-2xl overflow-hidden bg-slate-900 text-white p-8 md:p-14">
        <img
          src="/images/banner.jpg"
          alt="Banner Toko Buku"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 max-w-xl space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold">
            Temukan Buku Favoritmu di PustakaKu
          </h1>
          <p className="text-slate-200 text-sm md:text-base">
            Koleksi buku terlengkap mulai dari fiksi, teknologi, bisnis, hingga pendidikan dengan harga terbaik.
          </p>
          <Link
            to="/catalog"
            className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 font-medium text-sm"
          >
            Jelajahi Katalog
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Buku Terbaru</h2>
          <Link to="/catalog" className="text-sm text-blue-600 hover:underline">
            Lihat Semua
          </Link>
        </div>
        {loading ? <Loading /> : <BookGrid books={books} onAddToCart={addToCart} />}
      </section>
    </div>
  );
}
