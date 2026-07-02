import projectService from './projectService';
import keyService from './keyService';
import analyticsService from './analyticsService';

const dashboardService = {
  getOverview: async () => {
    // 1. Get all projects
    const projectsResponse = await projectService.getProjects();
    const projects = projectsResponse.data || [];
    
    // 2. Get all client keys
    const keysResponse = await keyService.getClientKeys();
    const keys = keysResponse.data || [];
    
    // 3. Get analytics for each project and aggregate
    let totalRequests = 0;
    let totalTokens = 0;
    let totalCost = 0.0;
    const projectStats = [];
    
    for (const project of projects) {
      try {
        const analyticsRes = await analyticsService.getSummary(project.id);
        if (analyticsRes && analyticsRes.success && analyticsRes.data) {
          const { requests = 0, tokens = 0, cost = 0.0 } = analyticsRes.data;
          totalRequests += requests;
          totalTokens += tokens;
          totalCost += cost;
          
          projectStats.push({
            id: project.id,
            name: project.name,
            requests,
            tokens,
            cost
          });
        }
      } catch (err) {
        console.error(`Failed to fetch analytics for project ${project.id}:`, err);
      }
    }
    
    return {
      projectsCount: projects.length,
      keysCount: keys.length,
      totalRequests,
      totalTokens,
      totalCost,
      projects,
      keys,
      projectStats
    };
  }
};

export default dashboardService;
