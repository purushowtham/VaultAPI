import api from './api';

const projectService = {
  getProjects: async () => {
    const response = await api.get('/api/projects');
    return response.data; // Renders ApiResponse<List<ProjectResponse>>
  },

  getProject: async (id) => {
    const response = await api.get(`/api/projects/${id}`);
    return response.data; // Renders ApiResponse<ProjectResponse>
  },

  createProject: async (projectData) => {
    const response = await api.post('/api/projects', projectData);
    return response.data; // Renders ApiResponse<ProjectResponse>
  },

  updateProject: async (id, projectData) => {
    const response = await api.put(`/api/projects/${id}`, projectData);
    return response.data; // Renders ApiResponse<ProjectResponse>
  },

  deleteProject: async (id) => {
    const response = await api.delete(`/api/projects/${id}`);
    return response.data; // Renders ApiResponse<String>
  },
};

export default projectService;
