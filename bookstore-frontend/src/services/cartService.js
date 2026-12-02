import api from './api';

/**
 * Service API untuk operasi keranjang belanja (/cart).
 * Digunakan oleh CartContext.
 */
const cartService = {
  async getCart() {
    const { data } = await api.get('/cart');
    return data;
  },
  async addItem(bookId, quantity = 1) {
    const { data } = await api.post('/cart', { book_id: bookId, quantity });
    return data;
  },
  async updateQuantity(itemId, quantity) {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    return data;
  },
  async removeItem(itemId) {
    const { data } = await api.delete(`/cart/${itemId}`);
    return data;
  },
  async clear() {
    const { data } = await api.delete('/cart');
    return data;
  },
};

export default cartService;
