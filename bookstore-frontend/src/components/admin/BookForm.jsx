import { useEffect, useState } from 'react';

/**
 * Form tambah/ubah data buku (digunakan oleh halaman ManageBooks).
 * Menerima initialData, daftar categories, error validasi API, dan callback onSubmit/onCancel.
 */
export default function BookForm({ initialData = {}, categories = [], errors = {}, submitting = false, onSubmit, onCancel }) {
  // State input teks/angka buku, diisi nilai awal saat mode edit
  const [form, setForm] = useState({
    title: initialData.title || '',
    author: initialData.author || '',
    category_id: initialData.category_id || '',
    price: initialData.price || '',
    stock: initialData.stock ?? 0,
    description: initialData.description || '',
  });
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialData.cover_url || '');

  // Bersihkan object URL preview lokal agar tidak terjadi memory leak
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Memperbarui field tertentu pada state form saat input berubah
  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
  };

  // Menyimpan file cover terpilih dan membuat URL preview sementara
  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setCoverFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(initialData.cover_url || '');
    }
  };

  // Membungkus seluruh field ke FormData (multipart) lalu meneruskan ke parent onSubmit
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('author', form.author);
    if (form.category_id) {
      formData.append('category_id', form.category_id);
    }
    formData.append('price', form.price);
    formData.append('stock', form.stock);
    formData.append('description', form.description || '');
    if (coverFile) {
      formData.append('cover_image', coverFile);
    }
    onSubmit(formData);
  };

  // Helper DRY untuk menyamakan gaya input & tampilan pesan error validasi per field
  const inputClass = (hasError) =>
    `w-full px-3 py-2 rounded-lg border text-sm ${hasError ? 'border-red-500' : 'border-slate-300'}`;

  const renderError = (fieldErrors) =>
    fieldErrors ? <p className="mt-1 text-xs text-red-600">{fieldErrors[0]}</p> : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Judul Buku</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={handleChange('title')}
          className={inputClass(errors.title)}
        />
        {renderError(errors.title)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Penulis</label>
          <input
            type="text"
            required
            value={form.author}
            onChange={handleChange('author')}
            className={inputClass(errors.author)}
          />
          {renderError(errors.author)}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
          <select
            value={form.category_id}
            onChange={handleChange('category_id')}
            className={inputClass(errors.category_id)}
          >
            <option value="">Pilih Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {renderError(errors.category_id)}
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
            className={inputClass(errors.price)}
          />
          {renderError(errors.price)}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Stok</label>
          <input
            type="number"
            min="0"
            required
            value={form.stock}
            onChange={handleChange('stock')}
            className={inputClass(errors.stock)}
          />
          {renderError(errors.stock)}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={handleChange('description')}
          className={inputClass(false)}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Foto Cover Buku</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <p className="mt-1 text-xs text-slate-500">Format gambar (JPG, PNG, WEBP), maksimal 2 MB.</p>
        {renderError(errors.cover_image)}
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview cover buku"
            className="mt-3 h-36 w-28 object-cover rounded-lg border border-slate-200"
          />
        )}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium disabled:opacity-50"
        >
          {submitting ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  );
}

// BookForm.jsx adalah komponen React yang menampilkan form untuk menambah atau mengubah data buku. Form ini mendukung input teks, angka, textarea, dan file upload untuk cover buku. Komponen ini juga menangani validasi error dari API dan menampilkan preview gambar cover yang dipilih.