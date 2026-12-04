import api from './api';

const aiService = {
  async getRecommendations(prompt) {
    const response = await api.post('/ai/recommendations', {
      prompt,
    });

    return response.data;
  },
};

export default aiService;