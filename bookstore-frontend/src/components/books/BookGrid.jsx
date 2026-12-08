import BookCard from './BookCard';

/**
 * Grid responsif yang merender daftar BookCard atau pesan kosong jika buku belum tersedia.
 * @param {Array} books - Daftar buku yang ditampilkan.
 * @param {Function} [onAddToCart] - Callback tambah ke keranjang yang diteruskan ke BookCard.
 */
export default function BookGrid({ books = [], onAddToCart }) {
  if (books.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
        Belum ada buku yang tersedia.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {books.map((book) => (
        <BookCard key={book.id} book={book} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
}

// BookGrid.jsx adalah komponen React yang menampilkan grid responsif dari daftar buku menggunakan BookCard. Jika tidak ada buku, akan ditampilkan pesan kosong. Komponen ini juga mendukung callback untuk menambah buku ke keranjang melalui props onAddToCart.