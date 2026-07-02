import api from './api';

const keyService = {
  // --- PROVIDER KEYS (API keys of OpenAI, Gemini, Groq, etc. stored per project) ---
  
  getProviderKeys: async (projectId) => {
    const response = await api.get(`/api/provider-keys/project/${projectId}`);
    return response.data; // Renders ApiResponse<List<ProviderKeyResponse>>
  },

  createProviderKey: async (projectId, provider, apiKey) => {
    const response = await api.post('/api/provider-keys', {
      projectId,
      provider,
      apiKey,
    });
    return response.data; // Renders ApiResponse<ProviderKeyResponse>
  },

  deleteProviderKey: async (id) => {
    const response = await api.delete(`/api/provider-keys/${id}`);
    return response.data; // Renders ApiResponse<String>
  },

  rotateProviderKey: async (id, newApiKey) => {
    const response = await api.put(`/api/provider-keys/${id}/rotate`, {
      apiKey: newApiKey,
    });
    return response.data; // Renders ApiResponse<ProviderKeyResponse>
  },

  // --- CLIENT API KEYS (keys issued to authenticate with VaultAPI gateway) ---

  getClientKeys: async () => {
    const response = await api.get('/api/keys');
    return response.data; // Renders ApiResponse<List<ApiKeyResponse>>
  },

  generateClientKey: async (projectId) => {
    const response = await api.post(`/api/keys/${projectId}`);
    return response.data; // Renders ApiResponse<ApiKeyResponse>
  },

  revokeClientKey: async (id) => {
    const response = await api.put(`/api/keys/${id}/revoke`);
    return response.data; // Renders ApiResponse<String>
  },

  deleteClientKey: async (id) => {
    const response = await api.delete(`/api/keys/${id}`);
    return response.data; // Renders ApiResponse<String>
  },

  getClientKeyQuota: async (id) => {
    const response = await api.get(`/api/keys/${id}/quota`);
    return response.data; // Renders ApiResponse<QuotaResponse>
  },
};

export default keyService;
