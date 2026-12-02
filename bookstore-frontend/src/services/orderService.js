import api from './api';

/**
 * Service API untuk manajemen pesanan pelanggan dan admin (/orders, /admin/orders).
 * Digunakan oleh halaman MyOrders, OrderDetail, Payment, dan ManageOrders.
 */
const orderService = {
  async getMyOrders(params = {}) {
    const { data } = await api.get('/orders', { params });
    return data;
  },
  async getAllOrders(params = {}) {
    const { data } = await api.get('/admin/orders', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },
  async updateStatus(id, status) {
    const { data } = await api.patch(`/admin/orders/${id}/status`, { status });
    return data;
  },
};

export default orderService;
