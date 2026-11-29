import { useState } from 'react';

export default function BookForm({ initialData = {}, categories = [], onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initialData.title || '',
    author: initialData.author || '',
    category_id: initialData.category_id || '',
    price: initialData.price || '',
    stock: initialData.stock ?? 0,
    description: initialData.description || '',
  });

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Judul Buku</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={handleChange('title')}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Penulis</label>
          <input
            type="text"
            required
            value={form.author}
            onChange={handleChange('author')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
          <select
            value={form.category_id}
            onChange={handleChange('category_id')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          >
            <option value="">Pilih Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Harga</label>
          <input
            type="number"
            min="0"
            required
            value={form.price}
            onChange={handleChange('price')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Stok</label>
          <input
            type="number"
            min="0"
            required
            value={form.stock}
            onChange={handleChange('stock')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={handleChange('description')}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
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
