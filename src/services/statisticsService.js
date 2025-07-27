import api from '../utils/api';

const statisticsService = {
  // Get overview statistics
  getOverview: async () => {
    try {
      const response = await api.get('/stats/overview');
      return response.data;
    } catch (error) {
      console.error('Error fetching overview statistics:', error);
      throw error;
    }
  },

  // Get challenges statistics
  getChallengesStats: async () => {
    try {
      const response = await api.get('/stats/challenges');
      return response.data;
    } catch (error) {
      console.error('Error fetching challenges statistics:', error);
      throw error;
    }
  },

  // Get performance statistics
  getPerformancesStats: async () => {
    try {
      const response = await api.get('/stats/performances');
      return response.data;
    } catch (error) {
      console.error('Error fetching performance statistics:', error);
      throw error;
    }
  },

  // Get rewards statistics
  getRewardsStats: async () => {
    try {
      const response = await api.get('/stats/recompenses');
      return response.data;
    } catch (error) {
      console.error('Error fetching rewards statistics:', error);
      throw error;
    }
  }
};

export default statisticsService;
