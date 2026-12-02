const defaultMethods = [
  { id: 'bca', name: 'Transfer Bank BCA', account: '1234567890 a.n. Toko Buku Online' },
  { id: 'mandiri', name: 'Transfer Bank Mandiri', account: '0987654321 a.n. Toko Buku Online' },
  { id: 'qris', name: 'QRIS', account: 'Scan QRIS pada halaman pembayaran' },
];

/**
 * Pilihan metode pembayaran (radio button BCA, Mandiri, atau QRIS) pada halaman Checkout/Payment.
 * @param {Array} [methods=defaultMethods] - Daftar metode pembayaran.
 * @param {string} selected - ID metode yang sedang dipilih.
 * @param {Function} onSelect - Callback saat metode dipilih.
 */
export default function PaymentMethod({ methods = defaultMethods, selected, onSelect }) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-slate-800">Pilih Metode Pembayaran</h3>
      {methods.map((method) => (
        <label
          key={method.id}
          className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
            selected === method.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white'
          }`}
        >
          <input
            type="radio"
            name="payment_method"
            value={method.id}
            checked={selected === method.id}
            onChange={() => onSelect(method.id)}
            className="mt-1"
          />
          <div>
            <p className="font-medium text-slate-800">{method.name}</p>
            <p className="text-xs text-slate-500">{method.account}</p>
          </div>
        </label>
      ))}
    </div>
  );
}
