
import { useBookContext } from './useBookContext';

/**
 * Custom hook ringkas untuk kebutuhan katalog buku (books, meta, loading, error, setParams, refetch).
 * Mengambil data dari BookContext.
 */
export default function useBooks() {
  const {
    books,
    meta,
    loading,
    error,
    setParams,
    refetch,
  } = useBookContext();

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
