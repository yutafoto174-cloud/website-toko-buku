/**
 * Komponen navigasi halaman (paginasi) untuk daftar buku maupun tabel admin.
 * @param {number} currentPage - Halaman aktif saat ini.
 * @param {number} totalPages - Total seluruh halaman.
 * @param {Function} onPageChange - Callback saat tombol halaman dipilih.
 */
export default function Pagination({ currentPage = 1, totalPages = 1, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm disabled:opacity-50"
      >
        Sebelumnya
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
            page === currentPage
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 text-slate-700 hover:bg-slate-100'
          }`}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm disabled:opacity-50"
      >
        Berikutnya
      </button>
    </div>
  );
}
