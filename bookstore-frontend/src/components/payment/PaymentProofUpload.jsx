import { useEffect, useState } from 'react';

/**
 * Form unggah file gambar bukti transfer/pembayaran pada halaman Payment.
 * Dilengkapi preview gambar sebelum dikirim agar pengguna dapat memeriksa bukti transfer.
 * @param {Function} onUpload - Callback pengirim file ke paymentService.uploadProof.
 * @param {boolean} [uploading=false] - Status proses unggah.
 */
export default function PaymentProofUpload({ onUpload, uploading = false }) {
  // State file gambar bukti pembayaran yang dipilih pengguna beserta URL preview lokalnya
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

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
      {previewUrl && (
        <div className="space-y-1">
          <p className="text-xs text-slate-500">Preview bukti pembayaran:</p>
          <img
            src={previewUrl}
            alt="Preview bukti pembayaran"
            className="max-h-48 rounded-lg border border-slate-200 object-contain bg-slate-50"
          />
        </div>
      )}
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
