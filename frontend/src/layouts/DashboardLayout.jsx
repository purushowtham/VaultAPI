import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import projectService from '../services/projectService';
import { useAuth } from '../contexts/AuthContext';

const DashboardLayout = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const fetchProjects = async (autoSelectId = null) => {
    try {
      setProjectsLoading(true);
      const res = await projectService.getProjects();
      if (res && res.success && res.data) {
        const projectList = res.data;
        setProjects(projectList);
        
        // Handle selection logic
        if (projectList.length > 0) {
          if (autoSelectId) {
            const found = projectList.find(p => p.id === autoSelectId);
            setSelectedProject(found || projectList[0]);
          } else if (!selectedProject || !projectList.find(p => p.id === selectedProject.id)) {
            // Default select the first project if nothing is selected or if selected is deleted
            setSelectedProject(projectList[0]);
          } else {
            // Keep the selected project but update its info (name, etc)
            const updated = projectList.find(p => p.id === selectedProject.id);
            setSelectedProject(updated);
          }
        } else {
          setSelectedProject(null);
        }
      }
    } catch (err) {
      console.error("Error fetching projects in layout", err);
    } finally {
      setProjectsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-[#09090b] text-[#f4f4f5] overflow-hidden font-sans">
      {/* Sidebar - Dark theme */}
      <Sidebar 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
      />

      {/* Main Content Area - Light theme background */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar 
          projects={projects}
          selectedProject={selectedProject}
          onSelectProject={handleProjectSelect}
          loadingProjects={projectsLoading}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
          refreshProjects={fetchProjects}
        />

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 animate-fade-in">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet context={{ 
              selectedProject, 
              setSelectedProject, 
              projects, 
              refreshProjects: fetchProjects,
              projectsLoading
            }} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
