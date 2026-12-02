import api from './api';

/**
 * Service API untuk memproses checkout pesanan (/checkout).
 * Digunakan oleh halaman Checkout.
 */
const checkoutService = {
  async processCheckout(payload) {
    const { data } = await api.post('/checkout', payload);
    return data;
  },
};

export default checkoutService;
