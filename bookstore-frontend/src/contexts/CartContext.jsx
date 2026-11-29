import { createContext, useState, useCallback, useMemo } from 'react';
import cartService from '../services/cartService';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cartService.getCart();
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = useCallback(async (book, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.book_id === book.id || item.id === book.id);
      if (existing) {
        return prev.map((item) =>
          item.book_id === book.id || item.id === book.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { id: book.id, book_id: book.id, book, quantity, price: book.price }];
    });
    try {
      await cartService.addItem(book.id, quantity);
    } catch {
      // Optimistic state kept if API is not ready yet
    }
  }, []);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );
    try {
      await cartService.updateQuantity(itemId, quantity);
    } catch {
      // Ignore if backend unavailable
    }
  }, []);

  const removeFromCart = useCallback(async (itemId) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    try {
      await cartService.removeItem(itemId);
    } catch {
      // Ignore if backend unavailable
    }
  }, []);

  const clearCart = useCallback(async () => {
    setItems([]);
    try {
      await cartService.clear();
    } catch {
      // Ignore if backend unavailable
    }
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [items]
  );

  const totalPrice = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.price || item.book?.price || 0) * (item.quantity || 1),
        0
      ),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        totalItems,
        totalPrice,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
