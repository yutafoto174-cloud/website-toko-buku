import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

/**
 * Halaman login pengguna (route "/login").
 * Mengautentikasi kredensial via AuthContext (useAuth) dan mengarahkan sesuai role.
 */
export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // State untuk menampilkan atau menyembunyikan teks password
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect otomatis jika pengguna sudah login agar tidak perlu login ulang
  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/customer', { replace: true });
    }
  }, [user, navigate]);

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
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 pr-10 rounded-lg border border-slate-300 text-sm"
            />
            {/* Tombol ikon mata untuk melihat atau menyembunyikan password */}
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              )}
            </button>
          </div>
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
