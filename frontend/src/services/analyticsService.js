import api from './api';

const analyticsService = {
  getSummary: async (projectId) => {
    const response = await api.get(`/api/analytics/${projectId}`);
    return response.data; // Renders ApiResponse<UsageSummaryResponse>
  },

  getProviders: async (projectId) => {
    const response = await api.get(`/api/analytics/${projectId}/providers`);
    return response.data; // Renders ApiResponse<List<ProviderStatsResponse>>
  },

  getDaily: async (projectId) => {
    const response = await api.get(`/api/analytics/${projectId}/daily`);
    return response.data; // Renders ApiResponse<UsageSummaryResponse>
  },

  getWeekly: async (projectId) => {
    const response = await api.get(`/api/analytics/${projectId}/weekly`);
    return response.data; // Renders ApiResponse<UsageSummaryResponse>
  },

  getMonthly: async (projectId) => {
    const response = await api.get(`/api/analytics/${projectId}/monthly`);
    return response.data; // Renders ApiResponse<UsageSummaryResponse>
  },

  getTimeline: async (projectId) => {
    const response = await api.get(`/api/analytics/${projectId}/timeline`);
    return response.data; // Renders ApiResponse<List<UsagePointResponse>>
  },
};

export default analyticsService;
