import { useState } from 'react';
import useBooks from '../../hooks/useBooks';
import bookService from '../../services/bookService';
import Modal from '../../components/common/Modal';
import StockForm from '../../components/admin/StockForm';
import Loading from '../../components/common/Loading';

export default function ManageStock() {
  const { books, loading, refetch } = useBooks();
  const [selectedBook, setSelectedBook] = useState(null);

  const handleUpdateStock = async (bookId, stock) => {
    await bookService.updateStock(bookId, stock);
    setSelectedBook(null);
    refetch();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Kelola Stok Buku</h1>
      {loading ? (
        <Loading />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
          {books.map((book) => (
            <div key={book.id} className="px-5 py-3.5 flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-800">{book.title}</p>
                <p className="text-xs text-slate-500">Stok saat ini: {book.stock}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBook(book)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
              >
                Ubah Stok
              </button>
            </div>
          ))}
          {books.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-sm">Belum ada buku.</div>
          )}
        </div>
      )}

      <Modal
        isOpen={!!selectedBook}
        title="Update Stok"
        onClose={() => setSelectedBook(null)}
      >
        {selectedBook && (
          <StockForm
            book={selectedBook}
            onSubmit={handleUpdateStock}
            onCancel={() => setSelectedBook(null)}
          />
        )}
      </Modal>
    </div>
  );
}
