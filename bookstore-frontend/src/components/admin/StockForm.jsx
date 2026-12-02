import { useState } from 'react';

/**
 * Form pembaruan jumlah stok buku (digunakan oleh halaman ManageStock).
 * Menerima objek book dan mengirim (book.id, stock) ke callback onSubmit.
 */
export default function StockForm({ book, onSubmit, onCancel }) {
  const [stock, setStock] = useState(book?.stock ?? 0);

  // Mengirim ID buku dan nilai stok numerik terbaru ke halaman parent
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(book.id, Number(stock));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-slate-600">
        Perbarui stok untuk: <strong className="text-slate-900">{book?.title}</strong>
      </p>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Jumlah Stok</label>
        <input
          type="number"
          min="0"
          required
          value={stock}
          onChange={(e) => setStock(e.target.value)}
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
          Update Stok
        </button>
      </div>
    </form>
  );
}
