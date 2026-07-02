import React from 'react';
import { Edit2, Trash2, Key, Calendar } from 'lucide-react';

const ProjectTable = ({ 
  projects = [], 
  onEdit, 
  onDelete, 
  onManageProviderKeys,
  loading = false 
}) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl overflow-hidden animate-pulse">
        <div className="h-12 bg-[#09090b]/80 border-b border-white/8"></div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 border-b border-white/5 flex items-center px-6 justify-between">
            <div className="h-4 bg-zinc-800 rounded w-1/4"></div>
            <div className="h-4 bg-zinc-800 rounded w-1/3"></div>
            <div className="h-4 bg-zinc-800 rounded w-1/8"></div>
            <div className="h-8 bg-zinc-800 rounded w-24"></div>
          </div>
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl p-12 text-center flex flex-col items-center justify-center">
        <div className="p-4 bg-[#09090b]/80 border border-white/8 text-zinc-500 rounded-2xl mb-4">
          <Calendar className="w-8 h-8" />
        </div>
        <h5 className="font-display font-bold text-lg text-white">No projects found</h5>
        <p className="text-zinc-400 text-sm mt-1 max-w-sm">Create your first project to configure model routes and start routing prompts.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#18181b] border border-white/8 rounded-2xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#09090b]/80 border-b border-white/8 text-zinc-500 font-bold text-xs uppercase tracking-wider">
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Description</th>
              <th className="px-6 py-4">Created Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm font-medium text-zinc-300">
            {projects.map((project) => (
              <tr key={project.id} className="hover:bg-[#09090b]/40 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <span className="font-display font-semibold text-white group-hover:text-blue-400 transition-colors">
                      {project.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-zinc-400 max-w-xs truncate">
                  {project.description || <span className="text-zinc-600 italic">No description</span>}
                </td>
                <td className="px-6 py-4 text-zinc-500 text-xs">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                    <span>{formatDate(project.createdAt)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => onManageProviderKeys(project)}
                      className="p-1.5 text-blue-400 hover:bg-blue-600/10 border border-transparent hover:border-blue-500/20 rounded-lg transition-colors flex items-center space-x-1"
                      title="Manage Encrypted Provider Keys"
                    >
                      <Key className="w-4 h-4" />
                      <span className="text-xs font-bold px-0.5 hidden sm:inline">Provider Keys</span>
                    </button>
                    <button
                      onClick={() => onEdit(project)}
                      className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-850 rounded-lg transition-colors"
                      title="Edit Project"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(project.id)}
                      className="p-1.5 text-rose-400 hover:text-rose-355 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProjectTable;
