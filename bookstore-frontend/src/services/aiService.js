import api from './api';

/**
 * Service API untuk fitur Rekomendasi Buku AI (/ai/recommendations).
 * Digunakan oleh halaman/komponen AIRecommendation.
 */
const aiService = {
  /**
   * Mengirim prompt kebutuhan buku ke backend dan mengembalikan daftar rekomendasi dari Gemini AI.
   */
  async getRecommendations(prompt) {
    const response = await api.post('/ai/recommendations', {
      prompt,
    });

    return response.data;
  },
};

export default aiService;