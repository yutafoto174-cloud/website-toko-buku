import { useState } from 'react';
import toast from 'react-hot-toast';
import { useBookContext } from '../../contexts/BookContext';
import formatCurrency from '../../utils/formatCurrency';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import BookForm from '../../components/admin/BookForm';
import Loading from '../../components/common/Loading';

export default function ManageBooks() {
  const {
    books,
    meta,
    categories,
    isLoading,
    isError,
    setParams,
    addBook,
    updateBook,
    deleteBook,
  } = useBookContext();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const applyFilters = (nextSearch, nextCategory, nextPage = 1) => {
    setPage(nextPage);
    setParams({
      search: nextSearch || undefined,
      category_id: nextCategory || undefined,
      page: nextPage,
    });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    applyFilters(search, selectedCategory, 1);
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    applyFilters(search, catId, 1);
  };

  const handleSave = async (formData) => {
    setFormErrors({});
    try {
      if (editing) {
        await updateBook.mutateAsync({ id: editing.id, formData });
        toast.success('Buku berhasil diperbarui!');
      } else {
        await addBook.mutateAsync(formData);
        toast.success('Buku berhasil disimpan!');
      }
      setModalOpen(false);
      setEditing(null);
    } catch (error) {
      if (error.response?.status === 422) {
        setFormErrors(error.response.data.errors || {});
        toast.error('Periksa kembali data yang dimasukkan.');
      } else {
        toast.error('Gagal menyimpan buku.');
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Anda yakin ingin menghapus buku ini?')) {
      return;
    }
    try {
      await deleteBook.mutateAsync(id);
      toast.success('Buku berhasil dihapus!');
    } catch {
      toast.error('Terjadi kesalahan saat menghapus buku.');
    }
  };

  const isSubmitting = addBook.isPending || updateBook.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Kelola Buku</h1>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormErrors({});
            setModalOpen(true);
          }}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium self-start sm:self-auto"
        >
          + Tambah Buku
        </button>
      </div>

      <form onSubmit={handleSearchSubmit} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3">
        <select
          value={selectedCategory}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white sm:w-56"
        >
          <option value="">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau penulis..."
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-700"
          >
            Cari
          </button>
        </div>
      </form>

      {isLoading ? (
        <Loading />
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          Gagal memuat data buku. Pastikan server backend sudah berjalan.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {books.map((book) => (
                <tr key={book.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={book.cover_url || '/images/default-book.png'}
                        alt={book.title}
                        className="w-10 h-14 object-cover rounded border border-slate-200 shrink-0"
                      />
                      <div>
                        <div className="font-medium text-slate-900">{book.title}</div>
                        <div className="text-xs text-slate-500">{book.author}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {book.category ? (
                      <button
                        type="button"
                        onClick={() => handleCategoryChange(String(book.category.id))}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {book.category.name}
                      </button>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{formatCurrency(book.price)}</td>
                  <td className="px-4 py-3">{book.stock}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(book);
                        setFormErrors({});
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

      <Pagination
        currentPage={page}
        totalPages={meta.last_page || 1}
        onPageChange={(nextPage) => applyFilters(search, selectedCategory, nextPage)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Buku' : 'Tambah Buku'}
        onClose={() => setModalOpen(false)}
      >
        <BookForm
          initialData={editing || {}}
          categories={categories}
          errors={formErrors}
          submitting={isSubmitting}
          onSubmit={handleSave}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
