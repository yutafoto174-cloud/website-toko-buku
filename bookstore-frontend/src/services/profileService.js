import api from './api';

const profileService = {
  async getProfile() {
    const { data } = await api.get('/profile');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/profile', payload);
    return data;
  },
  async changePassword(payload) {
    const { data } = await api.put('/profile/password', payload);
    return data;
  },
};

export default profileService;
