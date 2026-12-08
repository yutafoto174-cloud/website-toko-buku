
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

/**
 * Custom hook untuk mengakses AuthContext (user, loading, isAuthenticated, login, register, logout).
 * Wajib dipanggil di dalam AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }

  return context;
}

export default useAuth;

/** useAuth.js bukan tempat proses loginnya (proses login ada di AuthContext.jsx). File useAuth.js ini hanyalah "alat pengambil data" dari AuthContext.jsx.*/
// useAuth.js adalah custom hook React yang memudahkan komponen lain untuk mengakses data autentikasi (user, loading, isAuthenticated) dan fungsi login, register, logout dari AuthContext. Hook ini harus dipanggil di dalam AuthProvider agar dapat berfungsi dengan benar.

/**  */