
import {
  createContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

import authService from '../services/authService';

/**
 * Context global untuk state autentikasi pengguna (user, token, login, register, logout).
 * Terhubung ke authService dan diakses melalui hook useAuth. Dipasang di App.jsx)
 */
export const AuthContext = createContext(null);

/**
 * Provider autentikasi yang menyinkronkan sesi login dengan localStorage dan endpoint /me.
 */
export function AuthProvider({ children }) {
  // Inisialisasi data user dari localStorage agar sesi bertahan saat refresh
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Status loading aktif jika token tersedia dan perlu verifikasi ke server
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem('token'))
  );

  // Verifikasi validitas token ke endpoint /me saat aplikasi pertama kali dimuat
  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const initializeAuth = async () => {
      try {
        const response = await authService.me();
        const userData = response.user || response;

        if (!cancelled) {
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        }
      } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  // Login
  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);

    if (response.token) {
      localStorage.setItem('token', response.token);
    }

    const userData = response.user || response;

    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);

    return userData;
  }, []);

  // Registrasi
  const register = useCallback(async (payload) => {
    const response = await authService.register(payload);

    if (response.token) {
      localStorage.setItem('token', response.token);

      const userData = response.user || response;

      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }

    return response;
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout API gagal:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}



/**Alur A — Saat User Login (Login.jsx -> AuthContext -> Navbar & CartContext)
User mengisi email & password di Login.jsx lalu klik Masuk.
Login.jsx memanggil login({ email, password }) milik AuthContext.jsx.
AuthContext memanggil authService.login(...) -> Axios (api.js) mengirim POST /api/auth/login ke AuthController@login di Laravel.
Laravel membalas JSON { token, user }.
AuthContext menyimpan token dan user ke localStorage, lalu memanggil setUser(userData).
Efek berantai otomatis ke tampilan (tanpa reload browser):
Navbar.jsx langsung berubah dari tombol Masuk / Daftar menjadi Dashboard & Keluar.
ProtectedRoute.jsx mengizinkan akses ke /customer atau /admin.
CartContext.jsx (yang ikut mendengarkan user dari AuthContext) melihat isCustomer === true, lalu otomatis memanggil GET /api/cart untuk mengisi angka keranjang di Navbar.*/