import api from './api';

const paymentService = {
  async getMethods() {
    const { data } = await api.get('/payments/methods');
    return data;
  },
  async uploadProof(orderId, formData) {
    const { data } = await api.post(`/payments/${orderId}/proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getPendingPayments() {
    const { data } = await api.get('/admin/payments');
    return data;
  },
  async verify(paymentId, status, note = '') {
    const { data } = await api.patch(`/admin/payments/${paymentId}/verify`, { status, note });
    return data;
  },
};

export default paymentService;
