import api from './api';

const bookService = {
  async getAll(params = {}) {
    const { data } = await api.get('/books', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/books/${id}`);
    return data;
  },
  async create(payload) {
    const config = payload instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined;
    const { data } = await api.post('/books', payload, config);
    return data;
  },
  async update(id, payload) {
    if (payload instanceof FormData) {
      if (!payload.has('_method')) {
        payload.append('_method', 'PUT');
      }
      const { data } = await api.post(`/books/${id}`, payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    }
    const { data } = await api.put(`/books/${id}`, payload);
    return data;
  },
  async updateStock(id, stock) {
    const { data } = await api.patch(`/books/${id}/stock`, { stock });
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/books/${id}`);
    return data;
  },
};

export default bookService;
