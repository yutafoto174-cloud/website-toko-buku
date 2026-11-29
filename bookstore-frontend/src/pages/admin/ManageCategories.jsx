import { useState, useEffect } from 'react';
import categoryService from '../../services/categoryService';
import Modal from '../../components/common/Modal';
import CategoryForm from '../../components/admin/CategoryForm';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    categoryService
      .getAll()
      .then((data) => setCategories(Array.isArray(data) ? data : data.data || []))
      .catch(() => setCategories([]));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (form) => {
    if (editing) {
      await categoryService.update(editing.id, form);
    } else {
      await categoryService.create(form);
    }
    setModalOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    await categoryService.remove(id);
    load();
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
