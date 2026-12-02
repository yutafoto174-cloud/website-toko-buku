import api from './api';

/**
 * Service API untuk autentikasi pengguna (login, register, logout, dan cek profil /auth/me).
 * Digunakan oleh AuthContext dan halaman Login/Register.
 */
const authService = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data;
  },
};

export default authService;
