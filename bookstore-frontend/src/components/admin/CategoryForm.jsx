import { useState } from 'react';

/**
 * Form sederhana untuk menambah atau mengubah nama kategori buku (digunakan oleh ManageCategories).
 */
export default function CategoryForm({ initialData = {}, onSubmit, onCancel }) {
  const [name, setName] = useState(initialData.name || '');

  // Mengirim payload nama kategori ke handler onSubmit di halaman parent
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Nama Kategori</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </div>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
            Batal
          </button>
        )}
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">
          Simpan
        </button>
      </div>
    </form>
  );
}
