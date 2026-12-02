
import { useContext } from 'react';
import { CartContext } from '../contexts/CartContext';

/**
 * Custom hook untuk mengakses CartContext (items, totalItems, totalPrice, dan aksi keranjang).
 * Wajib dipanggil di dalam CartProvider.
 */
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart harus digunakan di dalam CartProvider');
  }

  return context;
}

export default useCart;
