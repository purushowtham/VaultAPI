import api from './api';

const gatewayService = {
  chat: async (projectId, provider, prompt) => {
    const response = await api.post('/api/gateway/chat', {
      projectId,
      provider,
      prompt,
    });
    return response.data; // Renders ApiResponse<ChatResponse>
  },
};

export default gatewayService;
