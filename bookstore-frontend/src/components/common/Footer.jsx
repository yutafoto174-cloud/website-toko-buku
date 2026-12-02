/**
 * Komponen footer global yang ditampilkan di bagian bawah PublicLayout dan CustomerLayout.
 */
export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-8 mt-auto">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <p className="font-semibold text-white">Toko Buku Online</p>
        <p>&copy; {new Date().getFullYear()} Toko Buku Online. Semua hak dilindungi.</p>
      </div>
    </footer>
  );
}
