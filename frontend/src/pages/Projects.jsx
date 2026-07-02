import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { 
  Plus, 
  Key, 
  Trash2, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  X
} from 'lucide-react';
import ProjectTable from '../components/ProjectTable';
import projectService from '../services/projectService';
import keyService from '../services/keyService';
import toast from 'react-hot-toast';

const PROVIDER_OPTIONS = [
  { value: 'GEMINI', name: 'Google Gemini', desc: 'Gemini 1.5, 2.0 & flash models' },
  { value: 'OPENAI', name: 'OpenAI', desc: 'GPT-4o, GPT-4, GPT-3.5 turbo' },
  { value: 'GROQ', name: 'Groq', desc: 'Llama 3, Mixtral high-speed inference' },
  { value: 'ANTHROPIC', name: 'Anthropic Claude', desc: 'Claude 3.5 Sonnet, Haiku' },
  { value: 'MISTRAL', name: 'Mistral AI', desc: 'Mixtral, Mistral Large' },
  { value: 'COHERE', name: 'Cohere', desc: 'Command R+, Embed models' }
];

const Projects = () => {
  const { projects, refreshProjects, projectsLoading } = useOutletContext();
  
  // Modal toggle states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showKeyManager, setShowKeyManager] = useState(false);

  // Form states
  const [targetProjectId, setTargetProjectId] = useState(null);
  const [targetProject, setTargetProject] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  // Provider Keys states
  const [providerKeys, setProviderKeys] = useState([]);
  const [loadingProviderKeys, setLoadingProviderKeys] = useState(false);
  
  // Register Key form states
  const [selectedProvider, setSelectedProvider] = useState('GEMINI');
  const [providerApiKey, setProviderApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [rotatingKeyId, setRotatingKeyId] = useState(null);
  const [rotateApiKeyVal, setRotateApiKeyVal] = useState('');

  // Submitting loaders
  const [submitting, setSubmitting] = useState(false);

  // Load project provider keys
  const fetchProviderKeys = async (projectId) => {
    try {
      setLoadingProviderKeys(true);
      const res = await keyService.getProviderKeys(projectId);
      if (res && res.success && res.data) {
        setProviderKeys(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load project provider keys');
    } finally {
      setLoadingProviderKeys(false);
    }
  };

  // Manage modals
  const handleOpenCreate = () => {
    setProjectName('');
    setProjectDesc('');
    setShowCreateModal(true);
  };

  const handleOpenEdit = (project) => {
    setTargetProjectId(project.id);
    setProjectName(project.name);
    setProjectDesc(project.description || '');
    setShowEditModal(true);
  };

  const handleOpenDelete = (id) => {
    setTargetProjectId(id);
    setShowDeleteConfirm(true);
  };

  const handleOpenKeyManager = (project) => {
    setTargetProject(project);
    setProviderApiKey('');
    setRotatingKeyId(null);
    setRotateApiKeyVal('');
    setShowKeyManager(true);
    fetchProviderKeys(project.id);
  };

  // Submit Operations
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    try {
      setSubmitting(true);
      const res = await projectService.createProject({
        name: projectName,
        description: projectDesc
      });
      if (res && res.success) {
        toast.success(`Project "${projectName}" created successfully`);
        setShowCreateModal(false);
        refreshProjects(res.data.id);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    try {
      setSubmitting(true);
      const res = await projectService.updateProject(targetProjectId, {
        name: projectName,
        description: projectDesc
      });
      if (res && res.success) {
        toast.success('Project details updated');
        setShowEditModal(false);
        refreshProjects(targetProjectId);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSubmitting(true);
      const res = await projectService.deleteProject(targetProjectId);
      if (res && res.success) {
        toast.success('Project deleted');
        setShowDeleteConfirm(false);
        refreshProjects();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete project');
    } finally {
      setSubmitting(false);
    }
  };

  // Provider Keys Operations
  const handleAddProviderKey = async (e) => {
    e.preventDefault();
    if (!providerApiKey.trim()) {
      toast.error('Provider key is required');
      return;
    }
    // Check if key is already registered for this provider
    if (providerKeys.some(k => k.provider === selectedProvider)) {
      toast.error(`A key for ${selectedProvider} is already configured in this project. Delete it first or rotate it.`);
      return;
    }

    try {
      setSubmitting(true);
      const res = await keyService.createProviderKey(
        targetProject.id,
        selectedProvider,
        providerApiKey
      );
      if (res && res.success) {
        toast.success(`${selectedProvider} key added and encrypted!`);
        setProviderApiKey('');
        fetchProviderKeys(targetProject.id);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to register provider key');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProviderKey = async (keyId) => {
    try {
      const res = await keyService.deleteProviderKey(keyId);
      if (res && res.success) {
        toast.success('Provider key removed');
        fetchProviderKeys(targetProject.id);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove provider key');
    }
  };

  const handleRotateProviderKey = async (e) => {
    e.preventDefault();
    if (!rotateApiKeyVal.trim()) return;
    try {
      setSubmitting(true);
      const res = await keyService.rotateProviderKey(rotatingKeyId, rotateApiKeyVal);
      if (res && res.success) {
        toast.success('Key successfully rotated!');
        setRotatingKeyId(null);
        setRotateApiKeyVal('');
        fetchProviderKeys(targetProject.id);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to rotate key');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight m-0">Projects Workspace</h1>
          <p className="text-sm text-zinc-400 mt-1">Manage project groups and secure encrypted provider endpoints.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-blue-600/10 flex items-center justify-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Project Table list */}
      <ProjectTable
        projects={projects}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
        onManageProviderKeys={handleOpenKeyManager}
        loading={projectsLoading}
      />

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#18181b] rounded-2xl shadow-2xl border border-white/8 animate-slide-up">
            <div className="px-6 py-4 border-b border-white/5">
              <h3 className="font-display font-bold text-lg text-white">Create New Project</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Setup a workspace containing specific model configurations.</p>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gemini Assistant Agent"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all placeholder-zinc-700"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  placeholder="Explain what models this project connects and where it routes prompts..."
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all placeholder-zinc-700 resize-none"
                />
              </div>
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-white/8 text-zinc-400 hover:bg-zinc-800 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                >
                  {submitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#18181b] rounded-2xl shadow-2xl border border-white/8 animate-slide-up">
            <div className="px-6 py-4 border-b border-white/5">
              <h3 className="font-display font-bold text-lg text-white">Edit Project</h3>
            </div>
            <form onSubmit={handleEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">Project Name</label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all resize-none"
                />
              </div>
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-white/8 text-zinc-400 hover:bg-zinc-800 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-[#18181b] rounded-2xl shadow-2xl border border-white/8 p-6 text-center animate-slide-up">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">Delete Project?</h3>
            <p className="text-xs text-zinc-450 mt-2">
              This action is permanent. Deleting this project will revoke all associated client API keys and remove encrypted provider credentials.
            </p>
            <div className="flex items-center justify-center space-x-3 mt-6">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-white/8 text-zinc-400 hover:bg-zinc-800 rounded-xl text-xs font-bold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={submitting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-800 text-white rounded-xl text-xs font-bold transition-all shadow-md"
              >
                {submitting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Provider Keys (Key Manager) Sidebar Modal */}
      {showKeyManager && targetProject && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
          <div 
            className="absolute inset-0"
            onClick={() => setShowKeyManager(false)}
          />
          <div className="w-full max-w-lg bg-[#18181b] h-full relative z-10 flex flex-col justify-between border-l border-white/8 animate-fade-in shadow-2xl">
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-500/10 border border-blue-500/20 text-blue-500 rounded-xl">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-white">{targetProject.name}</h3>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">Encrypted Provider Credentials</p>
                </div>
              </div>
              <button
                onClick={() => setShowKeyManager(false)}
                className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content (Scroller) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Existing configured keys */}
              <div>
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-3">Configured Keys</h4>
                
                {loadingProviderKeys ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-14 bg-zinc-800 rounded-xl"></div>
                    <div className="h-14 bg-zinc-800 rounded-xl"></div>
                  </div>
                ) : providerKeys.length === 0 ? (
                  <div className="bg-[#09090b] border border-white/8 rounded-xl p-6 text-center italic text-xs text-zinc-500">
                    No provider keys configured for this project yet. Add a key below.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {providerKeys.map((k) => (
                      <div 
                        key={k.id} 
                        className="p-4 bg-[#09090b]/80 border border-white/8 rounded-xl flex flex-col space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="inline-flex items-center px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-[9px] font-bold tracking-wide uppercase">
                              {k.provider}
                            </span>
                            <span className="text-xs font-mono text-zinc-500">{k.maskedKey}</span>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => {
                                setRotatingKeyId(k.id);
                                setRotateApiKeyVal('');
                              }}
                              className="p-1.5 text-zinc-450 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                              title="Rotate Key"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProviderKey(k.id)}
                              className="p-1.5 text-rose-400 hover:text-rose-355 hover:bg-rose-500/10 rounded-lg transition-colors"
                              title="Remove Key"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Rotate Inline Form */}
                        {rotatingKeyId === k.id && (
                          <form 
                            onSubmit={handleRotateProviderKey} 
                            className="bg-[#18181b] border border-white/8 p-3 rounded-lg flex items-center space-x-2 animate-fade-in"
                          >
                            <input
                              type="password"
                              required
                              placeholder="Paste new API key..."
                              value={rotateApiKeyVal}
                              onChange={(e) => setRotateApiKeyVal(e.target.value)}
                              className="flex-1 px-2.5 py-1.5 bg-[#09090b] border border-white/8 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/5 placeholder-zinc-700"
                            />
                            <button
                              type="submit"
                              disabled={submitting}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold transition-all"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setRotatingKeyId(null)}
                              className="px-2 py-1.5 border border-white/8 text-zinc-450 hover:bg-zinc-800 rounded-lg text-[10px] font-bold"
                            >
                              Cancel
                            </button>
                          </form>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add provider key form */}
              <div className="border-t border-white/5 pt-6">
                <div className="flex items-center space-x-1.5 mb-3">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  <h4 className="text-xs font-bold text-zinc-350 uppercase tracking-wider">Configure New Provider Endpoint</h4>
                </div>

                <form onSubmit={handleAddProviderKey} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Select Model Provider</label>
                    <div className="grid grid-cols-2 gap-2">
                      {PROVIDER_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSelectedProvider(opt.value)}
                          className={`p-3 text-left rounded-xl border transition-all ${
                            selectedProvider === opt.value
                              ? 'border-blue-500 bg-blue-500/5 shadow-sm'
                              : 'border-white/8 bg-[#09090b] hover:border-white/12'
                          }`}
                        >
                          <p className={`text-xs font-bold ${selectedProvider === opt.value ? 'text-blue-400' : 'text-zinc-300'}`}>
                            {opt.name}
                          </p>
                          <p className="text-[10px] text-zinc-500 mt-0.5 line-clamp-1">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">API Key Credentials</label>
                    <div className="relative">
                      <input
                        type={showApiKeyInput ? 'text' : 'password'}
                        required
                        placeholder={`Paste secret API key for ${selectedProvider}...`}
                        value={providerApiKey}
                        onChange={(e) => setProviderApiKey(e.target.value)}
                        className="w-full pl-3.5 pr-10 py-2 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all placeholder-zinc-700"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-300 transition-colors"
                      >
                        {showApiKeyInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-1.5 flex items-start space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>
                        Your secret key is immediately encrypted client-side/server-side using AES. VaultAPI will proxy your requests and never expose the plaintext key values.
                      </span>
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center space-x-1.5"
                  >
                    {submitting && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                    <span>Securely Register Key</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Footer status */}
            <div className="px-6 py-4 border-t border-white/5 bg-[#09090b]/40 flex items-center space-x-2 text-[10px] font-bold text-zinc-500">
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
              <span>Project configured endpoints are globally active.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
