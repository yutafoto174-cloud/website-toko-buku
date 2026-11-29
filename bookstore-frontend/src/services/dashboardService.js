import api from './api';

const dashboardService = {
  async getAdminSummary() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  async getSalesReport(params = {}) {
    const { data } = await api.get('/admin/reports/sales', { params });
    return data;
  },
  async getCustomerSummary() {
    const { data } = await api.get('/customer/dashboard');
    return data;
  },
};

export default dashboardService;
