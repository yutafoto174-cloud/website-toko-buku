import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

/**
 * Halaman pendaftaran akun baru (route "/register").
 * Memvalidasi kecocokan password di client lalu mendaftarkan user via AuthContext (useAuth).
 */
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Memvalidasi konfirmasi password, memanggil register API, lalu mengarahkan ke /login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirmation) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-6 mt-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6 text-center">Daftar Akun</h1>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={handleChange('name')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={handleChange('email')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={handleChange('password')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Konfirmasi Password</label>
          <input
            type="password"
            required
            value={form.password_confirmation}
            onChange={handleChange('password_confirmation')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-slate-300"
        >
          {submitting ? 'Memproses...' : 'Daftar'}
        </button>
      </form>
      <p className="text-sm text-center text-slate-600 mt-4">
        Sudah punya akun?{' '}
        <Link to="/login" className="text-blue-600 hover:underline font-medium">
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}

/**Register.jsx adalah halaman pendaftaran akun baru. Menggunakan useAuth untuk mendaftarkan user baru dengan nama, email, password, dan konfirmasi password. Jika berhasil, diarahkan ke /login. Jika gagal, menampilkan pesan error. Form pendaftaran memiliki state untuk input form, error, dan submitting. Validasi konfirmasi password dilakukan di client sebelum memanggil API register.*/ 