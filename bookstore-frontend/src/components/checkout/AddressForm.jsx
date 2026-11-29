export default function AddressForm({ address, onChange }) {
  const handleField = (field) => (e) => {
    onChange({ ...address, [field]: e.target.value });
  };

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-slate-800">Alamat Pengiriman</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nama Penerima</label>
          <input
            type="text"
            required
            value={address.recipient_name || ''}
            onChange={handleField('recipient_name')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">No. Telepon</label>
          <input
            type="tel"
            required
            value={address.phone || ''}
            onChange={handleField('phone')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Alamat Lengkap</label>
        <textarea
          rows={3}
          required
          value={address.street || ''}
          onChange={handleField('street')}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Kota</label>
          <input
            type="text"
            required
            value={address.city || ''}
            onChange={handleField('city')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Kode Pos</label>
          <input
            type="text"
            required
            value={address.postal_code || ''}
            onChange={handleField('postal_code')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
