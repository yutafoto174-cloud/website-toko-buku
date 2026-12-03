import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import categoryService from '../../services/categoryService';
import Modal from '../../components/common/Modal';
import CategoryForm from '../../components/admin/CategoryForm';
import Loading from '../../components/common/Loading';

/**
 * Halaman manajemen kategori buku admin (route "/admin/categories").
 * Mengelola CRUD kategori secara konsisten dengan React Query (useQuery) dan invalidate cache.
 */
export default function ManageCategories() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // Mengambil daftar kategori dari cache React Query (sinkron dengan BookContext)
  const { data: categoriesResponse, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getAll(),
  });

  const categories = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : categoriesResponse?.data || [];

  // Menyimpan kategori baru atau memperbarui kategori terpilih dengan feedback langsung
  const handleSave = async (form) => {
    const toastId = toast.loading(editing ? 'Memperbarui kategori...' : 'Menambahkan kategori...');
    try {
      if (editing) {
        await categoryService.update(editing.id, form);
        toast.success('Kategori berhasil diperbarui!', { id: toastId });
      } else {
        await categoryService.create(form);
        toast.success('Kategori berhasil ditambahkan!', { id: toastId });
      }
      setModalOpen(false);
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menyimpan kategori.', { id: toastId });
    }
  };

  // Menghapus kategori berdasarkan id dengan konfirmasi dan penanganan error (misal 409 Conflict)
  const handleDelete = async (id) => {
    if (!window.confirm('Anda yakin ingin menghapus kategori ini?')) {
      return;
    }
    const toastId = toast.loading('Menghapus kategori...');
    try {
      await categoryService.remove(id);
      toast.success('Kategori berhasil dihapus!', { id: toastId });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menghapus kategori.', { id: toastId });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Kelola Kategori</h1>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
        >
          + Tambah Kategori
        </button>
      </div>

      {isLoading ? (
        <Loading />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
          {categories.map((cat) => (
            <div key={cat.id} className="px-5 py-3.5 flex items-center justify-between">
              <span className="font-medium text-slate-800">{cat.name}</span>
              <div className="space-x-3 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(cat);
                    setModalOpen(true);
                  }}
                  className="text-blue-600 hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat.id)}
                  className="text-red-600 hover:underline"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-sm">Belum ada kategori.</div>
          )}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Kategori' : 'Tambah Kategori'}
        onClose={() => setModalOpen(false)}
      >
        <CategoryForm
          initialData={editing || {}}
          onSubmit={handleSave}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}


/**ManageCategories.jsx adalah halaman admin untuk menampilkan daftar kategori buku, menambah kategori baru, mengedit kategori, dan menghapus kategori. Data kategori diambil dari API backend melalui categoryService.getAll(). Mutasi CRUD kategori dilakukan langsung melalui categoryService (create, update, remove).*/

/**ManageCategories.jsx menggunakan React state untuk menyimpan daftar kategori, modal terbuka/tutup, dan kategori yang sedang diedit. Error handling dan feedback pengguna dilakukan melalui toast notifications. Modal form untuk tambah/edit kategori menggunakan komponen CategoryForm.*/