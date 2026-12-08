
import { createContext, useState } from 'react';

import {
  useQuery, //useQuery untuk mengambil daftar buku
  useMutation, //useMutation untuk menambahkan, memperbarui, dan menghapus buku
  useQueryClient, //useQueryClient untuk mengakses cache query global React Query
} from '@tanstack/react-query';

import bookService from '../services/bookService';
import categoryService from '../services/categoryService';

/**
 * Context global untuk katalog buku, kategori, filter/paginasi, dan mutasi CRUD buku.
 * Terhubung ke bookService & categoryService; diakses lewat hook useBookContext.
 * (Dipasang di main.jsx)
 */
export const BookContext = createContext(null);

/**
 * Provider data buku dan kategori berbasis React Query.
 */
export function BookProvider({ children }) {
  const queryClient = useQueryClient();

  // State parameter filter, pencarian, dan halaman katalog buku
  const [params, setParams] = useState({});

  // Query daftar buku berdasarkan params aktif
  const {
    data: booksResponse,
    isLoading,
    isError,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ['books', params],
    queryFn: () => bookService.getAll(params),
  });

  // Query daftar kategori buku (di-cache 5 menit karena jarang berubah)
  const {
    data: categoriesResponse,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  // Menyesuaikan struktur respons buku
  const responseData = booksResponse?.data ?? booksResponse;

  const books = Array.isArray(responseData)
    ? responseData
    : [];

  const meta = booksResponse?.meta || {
    current_page: 1,
    last_page: 1,
    total: books.length,
  };

  // Menyesuaikan struktur respons kategori
  const categoriesData =
    categoriesResponse?.data ?? categoriesResponse;

  const categories = Array.isArray(categoriesData)
    ? categoriesData
    : [];

  // Pesan error pengambilan buku
  const error = isError
    ? queryError?.response?.data?.message ||
      queryError?.message ||
      'Gagal mengambil data buku.'
    : null;

  // Mengambil detail buku
  const getBookById = async (id) => {
    const response = await bookService.getById(id);
    return response?.data || response;
  };

  // Mutasi tambah buku baru lalu invalidate cache query books & admin-books
  const addBook = useMutation({
    mutationFn: (formData) => bookService.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
    },
  });

  // Mutasi perbarui buku lalu invalidate cache query books & admin-books
  const updateBook = useMutation({
    mutationFn: ({ id, formData }) =>
      bookService.update(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
    },
  });

  // Mutasi hapus buku lalu invalidate cache query books & admin-books
  const deleteBook = useMutation({
    mutationFn: (id) => bookService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
    },
  });

  return (
    <BookContext.Provider
      value={{
        books,
        meta,
        categories,
        loading: isLoading,
        isLoading,
        isError,
        error,
        params,
        setParams,
        refetch,
        getBookById,
        addBook,
        updateBook,
        deleteBook,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}


// BookContext.jsx adalah konteks global React yang menyediakan data buku, kategori, filter/paginasi, dan fungsi mutasi CRUD buku. Komponen ini menggunakan React Query untuk mengambil dan mengelola data dari bookService dan categoryService, serta menyediakan state dan fungsi yang dapat diakses oleh komponen anak melalui hook useBookContext.