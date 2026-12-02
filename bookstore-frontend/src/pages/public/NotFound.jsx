import { Link } from 'react-router-dom';

/**
 * Halaman fallback 404 Not Found (route "*").
 * Ditampilkan ketika pengguna mengakses URL frontend yang tidak terdaftar di App.jsx.
 */
export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto text-center py-16 space-y-4">
      <p className="text-5xl font-bold text-blue-600">404</p>
      <h1 className="text-2xl font-bold text-slate-900">Halaman Tidak Ditemukan</h1>
      <p className="text-sm text-slate-600">
        Maaf, alamat URL yang Anda buka tidak tersedia atau sudah dipindahkan.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          Ke Beranda
        </Link>
        <Link
          to="/catalog"
          className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
        >
          Jelajahi Katalog
        </Link>
      </div>
    </div>
  );
}
