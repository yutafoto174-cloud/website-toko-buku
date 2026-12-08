
/**
 * Entry point aplikasi React.
 * Membungkus App dengan QueryClientProvider (React Query), BookProvider, dan Toaster notifikasi.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import {
  QueryClient,
  QueryClientProvider, // QueryClientProvider untuk menyediakan konteks React Query ke seluruh aplikasi
} from '@tanstack/react-query';

import { Toaster } from 'react-hot-toast'; // Toaster untuk menampilkan notifikasi toast di seluruh aplikasi

import { BookProvider } from './contexts/BookContext.jsx'; // BookProvider untuk menyediakan konteks global buku dan kategori ke seluruh aplikasi
import './assets/styles/global.css';
import App from './App.jsx';

// Konfigurasi pusat React Query.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BookProvider>
        <App />

        <Toaster
          position="top-right"
          reverseOrder={false}
        />
      </BookProvider>
    </QueryClientProvider>
  </StrictMode>
);
