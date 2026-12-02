import { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import profileService from '../../services/profileService';

/**
 * Halaman profil pelanggan (route "/customer/profile").
 * Memuat dan memperbarui data profil pengguna lewat profileService serta inisialisasi dari AuthContext.
 */
export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: '' });
  const [message, setMessage] = useState('');

  // Ambil data profil terbaru dari server saat halaman dibuka
  useEffect(() => {
    profileService
      .getProfile()
      .then((data) => {
        const p = data.user || data;
        setForm({ name: p.name || '', email: p.email || '', phone: p.phone || '' });
      })
      .catch(() => {});
  }, []);

  // Mengirim perubahan profil ke API dan menampilkan pesan status ke pengguna
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await profileService.updateProfile(form);
      setMessage('Profil berhasil diperbarui.');
    } catch {
      setMessage('Gagal memperbarui profil.');
    }
  };

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Profil Saya</h1>
      {message && <div className="p-3 rounded-lg bg-blue-50 text-blue-700 text-sm">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nama</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">No. Telepon</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}
