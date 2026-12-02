/**
 * Tombol filter kategori buku pada halaman Catalog.
 * @param {Array} categories - Daftar kategori dari BookContext.
 * @param {string|number} selectedCategory - ID kategori yang sedang aktif.
 * @param {Function} onSelectCategory - Callback saat kategori dipilih.
 */
export default function BookFilter({ categories = [], selectedCategory = '', onSelectCategory }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onSelectCategory('')}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
          selectedCategory === ''
            ? 'bg-blue-600 text-white'
            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
        }`}
      >
        Semua
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => onSelectCategory(cat.id)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
            String(selectedCategory) === String(cat.id)
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
