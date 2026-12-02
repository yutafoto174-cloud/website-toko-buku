/**
 * Form pencarian buku berdasarkan judul atau penulis pada halaman Catalog.
 * @param {string} value - Kata kunci pencarian saat ini.
 * @param {Function} onChange - Callback perubahan input teks.
 * @param {Function} [onSubmit] - Callback saat form disubmit.
 */
export default function BookSearch({ value = '', onChange, onSubmit }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-md">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cari judul buku atau penulis..."
        className="flex-1 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="submit"
        className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
      >
        Cari
      </button>
    </form>
  );
}
