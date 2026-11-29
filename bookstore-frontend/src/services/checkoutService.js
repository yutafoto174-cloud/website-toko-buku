import api from './api';

const checkoutService = {
  async processCheckout(payload) {
    const { data } = await api.post('/checkout', payload);
    return data;
  },
};

export default checkoutService;
