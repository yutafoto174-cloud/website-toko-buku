
import { useContext } from 'react';
import { BookContext } from '../contexts/BookContext';

/**
 * Custom hook untuk mengakses seluruh state dan mutasi dari BookContext.
 * Wajib dipanggil di dalam BookProvider.
 */
export function useBookContext() {
  const context = useContext(BookContext);

  if (!context) {
    throw new Error(
      'useBookContext harus digunakan di dalam BookProvider'
    );
  }

  return context;
}

export default useBookContext;

/**useBookContext.js -> dipakai di halaman admin ManageBooks.jsx (untuk tambah, edit, hapus buku, dan ambil daftar kategori).*/

//punya admin
