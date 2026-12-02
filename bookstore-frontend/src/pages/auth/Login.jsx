import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

/**
 * Halaman login pengguna (route "/login").
 * Mengautentikasi kredensial via AuthContext (useAuth) dan mengarahkan sesuai role.
 */
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Mengirim kredensial login ke AuthContext lalu redirect ke /admin atau /customer
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      navigate(user?.role === 'admin' ? '/admin' : '/customer');
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-6 mt-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6 text-center">Masuk</h1>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-slate-300"
        >
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
      <p className="text-sm text-center text-slate-600 mt-4">
        Belum punya akun?{' '}
        <Link to="/register" className="text-blue-600 hover:underline font-medium">
          Daftar di sini
        </Link>
      </p>
    </div>
  );
}


/**Login.jsx adalah halaman login pengguna. Menggunakan useAuth untuk mengautentikasi kredensial email dan password. Jika berhasil, diarahkan ke /admin atau /customer sesuai role. Jika gagal, menampilkan pesan error. Form login memiliki state untuk email, password, error, dan submitting.*/

/**Login.jsx menggunakan React Router untuk navigasi setelah login, dan menampilkan link ke halaman register jika pengguna belum memiliki akun. Form login memiliki validasi sederhana (required) dan menonaktifkan tombol submit saat sedang memproses login.*/
