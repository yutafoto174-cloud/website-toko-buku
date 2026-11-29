import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { BookProvider } from './contexts/BookContext.jsx';
import './assets/styles/global.css';
import App from './App.jsx';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BookProvider>
        <App />
        <Toaster position="top-right" reverseOrder={false} />
      </BookProvider>
    </QueryClientProvider>
  </StrictMode>
);
