import api from './api';

const assistantService = {
  // projectId is optional — when given, the backend marks which providers
  // have keys configured and restricts the recommendation to those.
  analyzePrompt: async (prompt, projectId = null) => {
    const response = await api.post('/api/assistant/analyze', {
      prompt,
      projectId,
    });
    return response.data; // Renders ApiResponse<PromptAnalysisResponse>
  },
};

export default assistantService;
