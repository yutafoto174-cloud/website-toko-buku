import { createContext, useContext, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import bookService from '../services/bookService';
import categoryService from '../services/categoryService';

const BookContext = createContext(null);

export function BookProvider({ children }) {
  const queryClient = useQueryClient();
  const [params, setParams] = useState({});

  const {
    data: booksResponse,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['books', params],
    queryFn: () => bookService.getAll(params),
  });

  const { data: categoriesResponse } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getAll(),
  });

  const books = Array.isArray(booksResponse) ? booksResponse : booksResponse?.data || [];
  const meta = booksResponse?.meta || { current_page: 1, last_page: 1, total: books.length };
  const categories = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : categoriesResponse?.data || [];

  const getBookById = async (id) => {
    const res = await bookService.getById(id);
    return res?.data || res;
  };

  const addBook = useMutation({
    mutationFn: (formData) => bookService.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });

  const updateBook = useMutation({
    mutationFn: ({ id, formData }) => bookService.update(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });

  const deleteBook = useMutation({
    mutationFn: (id) => bookService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });

  return (
    <BookContext.Provider
      value={{
        books,
        meta,
        categories,
        isLoading,
        isError,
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

export function useBookContext() {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error('useBookContext harus digunakan di dalam BookProvider.');
  }
  return context;
}
