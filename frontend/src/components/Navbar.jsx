import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Menu, 
  ChevronDown, 
  LogOut, 
  User, 
  Plus, 
  Briefcase 
} from 'lucide-react';
import projectService from '../services/projectService';
import toast from 'react-hot-toast';

const Navbar = ({ 
  projects = [], 
  selectedProject = null, 
  onSelectProject, 
  loadingProjects = false, 
  toggleSidebar,
  onLogout,
  refreshProjects
}) => {
  const { user } = useAuth();
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const projectDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(e.target)) {
        setProjectDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleCreateProjectSubmit = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) {
      toast.error('Project name is required');
      return;
    }
    try {
      setCreating(true);
      const res = await projectService.createProject({
        name: newProjectName,
        description: newProjectDesc
      });
      if (res && res.success && res.data) {
        toast.success(`Project "${res.data.name}" created!`);
        setNewProjectName('');
        setNewProjectDesc('');
        setShowCreateModal(false);
        // Refresh project list and select the newly created project
        if (refreshProjects) {
          await refreshProjects(res.data.id);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <>
      <header className="h-16 flex items-center justify-between px-6 bg-[#18181b] border-b border-white/5 z-30 shadow-md relative">
        {/* Left Section: Sidebar Toggle & Project Selector */}
        <div className="flex items-center space-x-4">
          <button
            onClick={toggleSidebar}
            className="p-2 -ml-2 rounded-lg text-zinc-400 hover:bg-zinc-800 lg:hidden"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Project Selector Dropdown */}
          <div className="relative" ref={projectDropdownRef}>
            <button
              onClick={() => setProjectDropdownOpen(!projectDropdownOpen)}
              className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg border border-white/8 bg-[#09090b]/80 hover:bg-[#09090b] hover:border-white/12 transition-all text-sm font-semibold text-zinc-100 focus:outline-none"
            >
              <Briefcase className="w-4 h-4 text-blue-500" />
              <span className="truncate max-w-[150px] sm:max-w-[200px]">
                {loadingProjects 
                  ? 'Loading projects...' 
                  : selectedProject 
                    ? selectedProject.name 
                    : 'No projects available'}
              </span>
              <ChevronDown className="w-4 h-4 text-zinc-400" />
            </button>

            {projectDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 bg-[#18181b] border border-white/8 rounded-xl shadow-2xl z-50 py-1 overflow-hidden animate-slide-up">
                <div className="px-4 py-2 border-b border-white/5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                  Select Project
                </div>
                <div className="max-h-56 overflow-y-auto">
                  {projects.map((proj) => (
                    <button
                      key={proj.id}
                      onClick={() => {
                        onSelectProject(proj);
                        setProjectDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                        selectedProject?.id === proj.id
                          ? 'bg-blue-600/10 text-blue-400 font-semibold'
                          : 'text-zinc-300 hover:bg-zinc-800/40'
                      }`}
                    >
                      <span className="truncate pr-4">{proj.name}</span>
                      {selectedProject?.id === proj.id && (
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      )}
                    </button>
                  ))}
                  {projects.length === 0 && !loadingProjects && (
                    <div className="px-4 py-3 text-sm text-zinc-500 italic">No projects found</div>
                  )}
                </div>
                <div className="p-2 border-t border-white/5 bg-[#09090b]/40">
                  <button
                    onClick={() => {
                      setProjectDropdownOpen(false);
                      setShowCreateModal(true);
                    }}
                    className="w-full flex items-center justify-center space-x-2 py-2 bg-[#18181b] hover:bg-zinc-800 border border-white/8 text-blue-400 rounded-lg text-xs font-bold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Project</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Profile & Actions */}
        <div className="flex items-center space-x-4">
          <div className="relative" ref={profileDropdownRef}>
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center space-x-2.5 focus:outline-none group"
            >
              <div className="w-8 h-8 rounded-full bg-zinc-800 border border-white/8 text-white flex items-center justify-center font-bold text-xs ring-2 ring-transparent group-hover:ring-blue-500/20 transition-all">
                {getInitials(user?.fullName)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-zinc-200 truncate max-w-[120px]">
                  {user?.fullName || 'User'}
                </p>
                <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">
                  {user?.role || 'Developer'}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-zinc-500" />
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#18181b] border border-white/8 rounded-xl shadow-2xl z-50 py-1 divide-y divide-white/5 overflow-hidden animate-slide-up">
                <div className="px-4 py-3 text-left">
                  <p className="text-sm font-semibold text-white">{user?.fullName}</p>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">{user?.email}</p>
                </div>
                <div className="py-1">
                  <div className="flex items-center space-x-2 px-4 py-2 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                    <User className="w-3.5 h-3.5 text-zinc-600" />
                    <span>Role: {user?.role || 'User'}</span>
                  </div>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center space-x-2 px-4 py-2.5 text-left text-sm text-rose-400 hover:bg-rose-500/10 transition-colors font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Quick Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#18181b] rounded-2xl shadow-2xl overflow-hidden border border-white/8 animate-slide-up">
            <div className="px-6 py-4 border-b border-white/5">
              <h3 className="font-display font-bold text-lg text-white">Create New Project</h3>
              <p className="text-xs text-zinc-400 mt-1">Setup a workspace containing specific model configurations and keys.</p>
            </div>
            <form onSubmit={handleCreateProjectSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Marketing Agent"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all placeholder-zinc-700"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">Description (Optional)</label>
                <textarea
                  placeholder="Provide a brief explanation of what this project does..."
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all placeholder-zinc-700 resize-none"
                />
              </div>
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewProjectName('');
                    setNewProjectDesc('');
                    setShowCreateModal(false);
                  }}
                  className="px-4 py-2 border border-white/8 text-zinc-400 hover:bg-zinc-800 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center space-x-1.5"
                >
                  {creating && <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  <span>Create Project</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
