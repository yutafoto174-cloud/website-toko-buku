import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import useBooks from '../../hooks/useBooks';
import bookService from '../../services/bookService';
import Modal from '../../components/common/Modal';
import StockForm from '../../components/admin/StockForm';
import Loading from '../../components/common/Loading';

/**
 * Halaman pengelolaan stok buku admin (route "/admin/stock").
 * Mengambil daftar buku via hook useBooks dan memperbarui stok via bookService.updateStock.
 */
export default function ManageStock() {
  const queryClient = useQueryClient();
  const { books, loading, refetch } = useBooks();
  const [selectedBook, setSelectedBook] = useState(null);

  // Menyimpan perubahan stok buku ke API dengan feedback toast langsung
  const handleUpdateStock = async (bookId, stock) => {
    const toastId = toast.loading('Memperbarui stok buku...');
    try {
      await bookService.updateStock(bookId, stock);
      toast.success('Stok buku berhasil diperbarui!', { id: toastId });
      setSelectedBook(null);
      refetch();
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal memperbarui stok buku.', { id: toastId });
    }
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

/**ManageStock.jsx adalah halaman admin untuk menampilkan daftar buku dan mengubah stok buku. Data buku diambil dari API backend melalui useBooks hook. Mutasi stok buku dilakukan melalui bookService.updateStock(). Error handling dan feedback pengguna dilakukan melalui toast notifications. Modal form untuk mengubah stok menggunakan komponen StockForm.*/

/**ManageStock.jsx menggunakan React state untuk menyimpan buku yang sedang dipilih untuk diubah stoknya, dan menampilkan modal form saat tombol "Ubah Stok" diklik. Setelah stok diperbarui, daftar buku dimuat ulang dengan memanggil refetch() dari useBooks hook.*/