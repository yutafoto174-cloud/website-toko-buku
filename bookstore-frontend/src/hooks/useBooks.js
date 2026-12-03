
import { useEffect } from 'react';
import { useBookContext } from './useBookContext';

/**
 * Custom hook ringkas untuk kebutuhan katalog buku (books, meta, loading, error, setParams, refetch).
 * Mengambil data dari BookContext dan menerapkan initialParams (misal { limit: 8 } di Home) saat mount.
 */
export default function useBooks(initialParams = {}) {
  const {
    books,
    meta,
    loading,
    error,
    setParams,
    refetch,
  } = useBookContext();

  // Sinkronkan parameter awal halaman (contoh: Home memakai limit 8, Catalog memakai default {})
  useEffect(() => {
    setParams(initialParams);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    books,
    meta,
    loading,
    error,
    setParams,
    refetch,
  };
}

/** useBooks.js bukan tempat proses CRUD buku. File useBooks.js ini hanyalah "alat pengambil data" dari BookContext.jsx.*/
