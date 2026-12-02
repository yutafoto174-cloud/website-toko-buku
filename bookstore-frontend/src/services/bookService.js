import api from './api';

/**
 * Service API untuk manajemen katalog buku publik & admin (CRUD, detail, dan stok).
 * Digunakan oleh BookContext serta halaman katalog/admin buku.
 */
const bookService = {
  async getAll(params = {}) {
    const { data } = await api.get('/books', { params });
    return data;
  },
  async getAllAdmin(params = {}) {
    const { data } = await api.get('/admin/books', { params });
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
      // Gunakan method spoofing _method=PUT agar Laravel dapat memproses upload file FormData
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

/**Folder src/services/ di frontend berfungsi sebagai kumpulan fungsi penghubung ke API Laravel (jembatan komunikasi antara React dan backend).*/

/**bookService.js adalah service API untuk manajemen katalog buku publik & admin (CRUD, detail, dan stok). Digunakan oleh BookContext serta halaman katalog/admin buku. Menggunakan instance Axios terpusat (api.js) untuk komunikasi dengan backend Laravel.*/