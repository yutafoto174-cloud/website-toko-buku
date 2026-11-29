import { useState } from 'react';
import AddressForm from './AddressForm';

export default function CheckoutForm({ onSubmit, submitting = false }) {
  const [address, setAddress] = useState({
    recipient_name: '',
    phone: '',
    street: '',
    city: '',
    postal_code: '',
  });
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...address, notes });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <AddressForm address={address} onChange={setAddress} />
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Catatan (Opsional)</label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Titipkan ke satpam"
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-slate-300"
      >
        {submitting ? 'Memproses...' : 'Buat Pesanan'}
      </button>
    </form>
  );
}
