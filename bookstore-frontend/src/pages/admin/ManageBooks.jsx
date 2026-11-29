import { useState, useEffect } from 'react';
import useBooks from '../../hooks/useBooks';
import bookService from '../../services/bookService';
import categoryService from '../../services/categoryService';
import formatCurrency from '../../utils/formatCurrency';
import Modal from '../../components/common/Modal';
import BookForm from '../../components/admin/BookForm';
import Loading from '../../components/common/Loading';

export default function ManageBooks() {
  const { books, loading, refetch } = useBooks();
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    categoryService
      .getAll()
      .then((data) => setCategories(Array.isArray(data) ? data : data.data || []))
      .catch(() => setCategories([]));
  }, []);

  const handleSave = async (form) => {
    if (editing) {
      await bookService.update(editing.id, form);
    } else {
      await bookService.create(form);
    }
    setModalOpen(false);
    setEditing(null);
    refetch();
  };

  const handleDelete = async (id) => {
    await bookService.remove(id);
    refetch();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Kelola Buku</h1>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
        >
          + Tambah Buku
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Penulis</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {books.map((book) => (
                <tr key={book.id}>
                  <td className="px-4 py-3 font-medium">{book.title}</td>
                  <td className="px-4 py-3">{book.author}</td>
                  <td className="px-4 py-3">{formatCurrency(book.price)}</td>
                  <td className="px-4 py-3">{book.stock}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(book);
                        setModalOpen(true);
                      }}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(book.id)}
                      className="text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
              {books.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Belum ada data buku.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Buku' : 'Tambah Buku'}
        onClose={() => setModalOpen(false)}
      >
        <BookForm
          initialData={editing || {}}
          categories={categories}
          onSubmit={handleSave}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
