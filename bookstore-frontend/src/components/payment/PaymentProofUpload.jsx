import { useState } from 'react';

/**
 * Form unggah file gambar bukti transfer/pembayaran pada halaman Payment.
 * @param {Function} onUpload - Callback pengirim file ke paymentService.uploadProof.
 * @param {boolean} [uploading=false] - Status proses unggah.
 */
export default function PaymentProofUpload({ onUpload, uploading = false }) {
  // State file gambar bukti pembayaran yang dipilih pengguna
  const [file, setFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return;
    onUpload(file);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-5 rounded-xl border border-slate-200">
      <h3 className="font-semibold text-slate-800">Unggah Bukti Pembayaran</h3>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
      <button
        type="submit"
        disabled={!file || uploading}
        className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:bg-slate-300"
      >
        {uploading ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
      </button>
    </form>
  );
}
