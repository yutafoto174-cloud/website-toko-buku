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
    const { data } = await api.post('/books', payload);
    return data;
  },
  async update(id, payload) {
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
