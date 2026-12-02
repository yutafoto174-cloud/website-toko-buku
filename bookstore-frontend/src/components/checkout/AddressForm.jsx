
/**
 * Sub-form input alamat pengiriman (penerima, telepon, jalan, kota, provinsi, kode pos).
 * Digunakan di dalam CheckoutForm.
 * @param {object} address - State objek alamat.
 * @param {Function} onChange - Setter perubahan state alamat.
 */
export default function AddressForm({ address, onChange }) {
  const handleField = (field) => (e) => {
    onChange({
      ...address,
      [field]: e.target.value,
    });
  };

  const inputClass =
    'w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500';

  const labelClass =
    'block text-sm font-medium text-slate-700 mb-1';

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-slate-800">
        Alamat Pengiriman
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            Nama Penerima
          </label>
          <input
            type="text"
            required
            value={address.recipient_name}
            onChange={handleField('recipient_name')}
            placeholder="Masukkan nama penerima"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            No. Telepon
          </label>
          <input
            type="tel"
            required
            value={address.phone}
            onChange={handleField('phone')}
            placeholder="Masukkan nomor telepon"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>
          Alamat Lengkap
        </label>
        <textarea
          rows={3}
          required
          value={address.street}
          onChange={handleField('street')}
          placeholder="Nama jalan, nomor rumah, kelurahan, dan kecamatan"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            Kota
          </label>
          <input
            type="text"
            required
            value={address.city}
            onChange={handleField('city')}
            placeholder="Masukkan kota"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Provinsi
          </label>
          <input
            type="text"
            required
            value={address.province}
            onChange={handleField('province')}
            placeholder="Masukkan provinsi"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>
          Kode Pos
        </label>
        <input
          type="text"
          required
          value={address.postal_code}
          onChange={handleField('postal_code')}
          placeholder="Masukkan kode pos"
          className={inputClass}
        />
      </div>
    </div>
  );
}
