import toast from 'react-hot-toast';
import formatCurrency from '../../utils/formatCurrency';

const BANK_DETAILS = {
  bca: {
    bank: 'Transfer Bank BCA',
    accountNumber: '1234567890',
    accountName: 'Toko Buku Online',
  },
  mandiri: {
    bank: 'Transfer Bank Mandiri',
    accountNumber: '0987654321',
    accountName: 'Toko Buku Online',
  },
};

/**
 * Menampilkan instruksi pembayaran (QRIS atau nomor rekening bank) beserta tombol salin rekening.
 * Digunakan pada halaman Payment.
 * @param {string} method - Metode pembayaran terpilih ('bca', 'mandiri', atau 'qris').
 * @param {number} [totalAmount] - Total tagihan yang harus dibayar.
 * @param {string} [orderNumber] - Nomor referensi pesanan.
 */
export default function PaymentInstruction({ method, totalAmount, orderNumber }) {
  const bankInfo = BANK_DETAILS[method];

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Nomor rekening disalin!');
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <p className="text-xs text-slate-500">Langkah 2 — Lakukan Pembayaran</p>
          <h3 className="font-semibold text-slate-800">Instruksi Pembayaran</h3>
        </div>
        {totalAmount != null && (
          <div className="text-right">
            <p className="text-xs text-slate-500">Total Tagihan</p>
            <p className="text-lg font-bold text-blue-600">{formatCurrency(totalAmount)}</p>
          </div>
        )}
      </div>

      {method === 'qris' ? (
        <div className="flex flex-col items-center text-center space-y-3 py-2">
          <div className="p-4 bg-white border-2 border-slate-200 rounded-xl shadow-xs">
            <svg
              viewBox="0 0 120 120"
              className="w-44 h-44 text-slate-900"
              aria-label="QR Code QRIS Toko Buku Online"
            >
              <rect width="120" height="120" fill="#ffffff" />
              <rect x="8" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="17" y="17" width="14" height="14" fill="currentColor" />
              <rect x="80" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="89" y="17" width="14" height="14" fill="currentColor" />
              <rect x="8" y="80" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="17" y="89" width="14" height="14" fill="currentColor" />
              <path
                fill="currentColor"
                d="M48 8h8v8h-8zm16 0h8v16h-8zm-16 16h8v8h-8zm8 8h8v8h-8zm16 8h8v8h-8zM8 48h16v8H8zm24 0h8v8h-8zm16 0h16v8H48zm24 0h8v16h-8zm16 0h8v8h-8zm16 0h8v16h-8zM16 64h8v8h-8zm16 0h16v8H32zm24 0h8v16h-8zm32 0h8v8h-8zm-16 16h16v8H72zm24 0h16v8H96zM48 88h8v16h-8zm16 8h8v8h-8zm16 0h8v16h-8zm16 8h16v8H96zM64 104h8v8h-8z"
              />
            </svg>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-800">QRIS — Toko Buku Online</p>
            {orderNumber && <p className="text-xs text-slate-500">Ref: {orderNumber}</p>}
            <p className="text-xs text-slate-600 max-w-sm">
              Scan kode QR di atas menggunakan aplikasi e-wallet (GoPay, OVO, DANA, ShopeePay) atau mobile banking,
              lalu simpan screenshot bukti bayar untuk diunggah di langkah berikutnya.
            </p>
          </div>
        </div>
      ) : (
        bankInfo && (
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">{bankInfo.bank}</p>
                <p className="text-lg font-mono font-bold text-slate-900">{bankInfo.accountNumber}</p>
                <p className="text-xs text-slate-600">a.n. {bankInfo.accountName}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(bankInfo.accountNumber)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 self-start sm:self-center"
              >
                Salin Nomor Rekening
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Transfer sesuai nominal total tagihan ke rekening di atas, lalu unggah bukti transfer di bawah ini.
            </p>
          </div>
        )
      )}
    </div>
  );
}
