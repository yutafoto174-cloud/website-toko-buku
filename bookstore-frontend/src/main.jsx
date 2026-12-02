
/**
 * Entry point aplikasi React.
 * Membungkus App dengan QueryClientProvider (React Query), BookProvider, dan Toaster notifikasi.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import { Toaster } from 'react-hot-toast';

import { BookProvider } from './contexts/BookContext.jsx';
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
