import { useState, useEffect, useCallback } from 'react';
import bookService from '../services/bookService';

export function useBooks(initialParams = {}) {
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [params, setParams] = useState(initialParams);

  const fetchBooks = useCallback(async (overrideParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookService.getAll(overrideParams ?? params);
      setBooks(Array.isArray(data) ? data : data.data || []);
      if (data?.meta) {
        setMeta(data.meta);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat daftar buku.');
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  return { books, meta, loading, error, params, setParams, refetch: fetchBooks };
}

export default useBooks;
