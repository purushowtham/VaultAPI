import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Terminal, 
  User, 
  Shield, 
  Send, 
  Bot, 
  Cpu, 
  Briefcase, 
  Sparkles
} from 'lucide-react';
import gatewayService from '../services/gatewayService';
import keyService from '../services/keyService';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const { user } = useAuth();
  const { selectedProject } = useOutletContext();
  
  // Settings Tab toggler: 'profile' | 'playground'
  const [activeTab, setActiveTab] = useState('playground');

  // Playground states
  const [provider, setProvider] = useState('GEMINI');
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [loadingPlayground, setLoadingPlayground] = useState(false);
  const [projectKeys, setProjectKeys] = useState([]);

  // Fetch provider keys of selected project to see what is active
  const checkActiveKeys = useCallback(async () => {
    if (selectedProject) {
      try {
        const res = await keyService.getProviderKeys(selectedProject.id);
        if (res && res.success && res.data) {
          setProjectKeys(res.data);
          // Set default provider to one that has configured key, if available
          if (res.data.length > 0) {
            setProvider(res.data[0].provider);
          }
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setProjectKeys([]);
    }
  }, [selectedProject]);

  useEffect(() => {
    checkActiveKeys();
    setChatHistory([]); // Clear chat history when switching project
  }, [selectedProject, checkActiveKeys]);

  const handleSendPrompt = async (e) => {
    e.preventDefault();
    if (!selectedProject) {
      toast.error('Create a project first to test the gateway');
      return;
    }
    if (!prompt.trim()) return;

    // Check if the selected provider key is configured.
    // AUTO routes among whatever keys exist, so it only needs at least one.
    if (provider === 'AUTO') {
      if (projectKeys.length === 0) {
        toast.error(`No provider keys configured for project "${selectedProject.name}". Configure one in Projects first!`);
        return;
      }
    } else if (!projectKeys.some(k => k.provider === provider)) {
      toast.error(`No key configured for ${provider} in project "${selectedProject.name}". Configure one in Projects first!`);
      return;
    }

    const userMessage = { role: 'user', content: prompt, timestamp: new Date() };
    setChatHistory((prev) => [...prev, userMessage]);
    const currentPrompt = prompt;
    setPrompt('');
    setLoadingPlayground(true);

    try {
      // AUTO: omit provider so the gateway routes to the best model for the prompt
      const res = await gatewayService.chat(
        selectedProject.id,
        provider === 'AUTO' ? null : provider,
        currentPrompt
      );
      if (res && res.success && res.data) {
        const assistantMessage = {
          role: 'assistant',
          provider: res.data.provider,
          content: res.data.response,
          timestamp: new Date()
        };
        setChatHistory((prev) => [...prev, assistantMessage]);
        if (res.data.autoRouted) {
          toast.success(`Auto-routed to ${res.data.provider} (${res.data.model})`);
        }
      } else {
        toast.error('Gateway returned empty or failed response');
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Gateway request failed. Verify provider key is valid.';
      toast.error(errMsg);
      setChatHistory((prev) => [
        ...prev, 
        { 
          role: 'system-error', 
          content: `Gateway Error: ${errMsg}`,
          timestamp: new Date() 
        }
      ]);
    } finally {
      setLoadingPlayground(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 border-b border-white/5 pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight m-0">Setup & Playground</h1>
          <p className="text-sm text-zinc-400 mt-1">Configure account details or interactively test AI API gateways.</p>
        </div>

        {/* Tab triggers */}
        <div className="inline-flex bg-[#18181b] border border-white/8 p-1 rounded-xl text-xs font-bold text-zinc-400">
          <button
            onClick={() => setActiveTab('playground')}
            className={`px-3.5 py-2 rounded-lg transition-all flex items-center space-x-1.5 ${
              activeTab === 'playground' 
                ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                : 'hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>AI Playground</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-2 rounded-lg transition-all flex items-center space-x-1.5 ${
              activeTab === 'profile' 
                ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                : 'hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Developer Profile</span>
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'playground' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left panel: configurations */}
          <div className="space-y-4">
            <div className="bg-[#18181b] border border-white/8 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center space-x-2 text-white border-b border-white/5 pb-3">
                <Cpu className="w-4 h-4 text-blue-500" />
                <h4 className="font-display font-bold text-sm">Proxy Controller</h4>
              </div>

              <div className="space-y-4 mt-4 text-xs">
                {/* Project selector reminder */}
                <div>
                  <label className="block font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Project Scope</label>
                  <div className="flex items-center space-x-2 px-3 py-2 bg-[#09090b] border border-white/8 rounded-xl font-semibold text-zinc-200">
                    <Briefcase className="w-4 h-4 text-blue-550" />
                    <span>{selectedProject ? selectedProject.name : 'No Project Selected'}</span>
                  </div>
                </div>

                {/* Provider selection */}
                <div>
                  <label className="block font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Target AI Model</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full px-3 py-2 bg-[#09090b] border border-white/8 rounded-xl font-bold text-zinc-200 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all"
                  >
                    <option value="AUTO" className="bg-[#18181b]">✨ Auto — best model for the prompt</option>
                    <option value="GEMINI" className="bg-[#18181b]">Google Gemini API</option>
                    <option value="OPENAI" className="bg-[#18181b]">OpenAI completions</option>
                    <option value="GROQ" className="bg-[#18181b]">Groq inference</option>
                    <option value="ANTHROPIC" className="bg-[#18181b]">Anthropic Claude</option>
                    <option value="MISTRAL" className="bg-[#18181b]">Mistral AI</option>
                    <option value="COHERE" className="bg-[#18181b]">Cohere Command</option>
                    <option value="DEEPSEEK" className="bg-[#18181b]">DeepSeek Chat</option>
                  </select>
                </div>

                {/* Status indicators */}
                <div className="border-t border-white/5 pt-4 space-y-2">
                  <h5 className="font-bold text-zinc-500 uppercase tracking-wider text-[10px]">Configured Keys Status</h5>
                  
                  {projectKeys.map((k) => (
                    <div key={k.id} className="flex items-center justify-between text-[11px] font-semibold text-zinc-350">
                      <span className="uppercase">{k.provider} Key</span>
                      <span className="inline-flex items-center text-emerald-400 space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Ready ({k.maskedKey})</span>
                      </span>
                    </div>
                  ))}

                  {projectKeys.length === 0 && (
                    <div className="text-[11px] text-amber-400 font-semibold bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl">
                      No provider keys configured for the active project. Configure keys in Projects workspace to run the tester.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick API docs reference */}
            <div className="bg-[#18181b] border border-white/8 text-zinc-300 rounded-2xl p-5 shadow-md">
              <h4 className="font-display font-bold text-sm text-white flex items-center space-x-1.5">
                <Bot className="w-4 h-4 text-blue-500" />
                <span>API Endpoint Reference</span>
              </h4>
              <p className="text-[10px] text-zinc-500 mt-1">Submit payload structures using the client SDKs.</p>
              
              <div className="space-y-3 mt-4 text-[10px] font-mono">
                <div className="bg-[#09090b] p-2.5 border border-white/8 rounded-lg text-zinc-300">
                  <span className="text-emerald-400 font-bold">POST</span> /api/gateway/chat
                </div>
                <div className="bg-[#09090b] p-2.5 border border-white/8 rounded-lg text-zinc-400 max-h-36 overflow-y-auto">
{`{
  "projectId": "${selectedProject?.id || 'UUID'}",
  "provider": ${provider === 'AUTO' ? 'null' : `"${provider}"`},
  "prompt": "Hello model"
}`}
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Chat dialogue playground */}
          <div className="lg:col-span-2 bg-[#18181b] border border-white/8 rounded-2xl shadow-sm h-[520px] flex flex-col justify-between overflow-hidden">
            {/* Header info */}
            <div className="px-5 py-3 border-b border-white/5 bg-[#09090b]/40 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1.5 font-bold text-zinc-300">
                <Sparkles className="w-4 h-4 text-blue-500" />
                <span>AI Gateway Chat Sandbox</span>
              </div>
              <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md font-bold text-[9px] uppercase">
                Gateway proxy mode
              </span>
            </div>

            {/* Chats stream container */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#09090b]/10">
              {chatHistory.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-12 h-12 rounded-full bg-[#09090b] border border-white/8 text-zinc-500 flex items-center justify-center mb-3">
                    <Terminal className="w-5 h-5" />
                  </div>
                  <h5 className="font-display font-bold text-sm text-zinc-300">AI Playground Ready</h5>
                  <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                    Type a prompt below to securely route queries through your project configurations.
                  </p>
                </div>
              )}

              {chatHistory.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex ${
                    msg.role === 'user' 
                      ? 'justify-end animate-fade-in' 
                      : 'justify-start animate-fade-in'
                  }`}
                >
                  <div 
                    className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-sm font-medium ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : msg.role === 'system-error'
                        ? 'bg-rose-500/10 border border-rose-500/20 text-rose-455 rounded-bl-none font-semibold'
                        : 'bg-[#09090b] border border-white/8 text-zinc-200 rounded-bl-none'
                    }`}
                  >
                    {msg.role !== 'user' && msg.role !== 'system-error' && (
                      <div className="flex items-center space-x-1 mb-1 text-[9px] font-bold text-zinc-500 uppercase">
                        <Bot className="w-3.5 h-3.5 text-blue-500" />
                        <span>{msg.provider} Response</span>
                      </div>
                    )}
                    
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    
                    <span className="block text-[9px] text-right mt-1.5 opacity-55">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}

              {loadingPlayground && (
                <div className="flex justify-start animate-pulse">
                  <div className="bg-[#09090b] border border-white/8 rounded-2xl rounded-bl-none p-4 max-w-sm flex items-center space-x-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>

            {/* Input form */}
            <form onSubmit={handleSendPrompt} className="p-4 border-t border-white/5 bg-[#18181b] flex items-center space-x-3">
              <input
                type="text"
                disabled={loadingPlayground || !selectedProject}
                placeholder={selectedProject 
                  ? `Prompt model through ${selectedProject.name}...` 
                  : 'Select or create a project first'}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-[#09090b] border border-white/8 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all placeholder-zinc-700"
              />
              <button
                type="submit"
                disabled={loadingPlayground || !prompt.trim() || !selectedProject}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-800 disabled:text-zinc-500 text-white rounded-xl transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-2xl bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center space-x-4 border-b border-white/5 pb-5">
            <div className="w-14 h-14 bg-zinc-800 border border-white/8 text-white rounded-full flex items-center justify-center font-bold font-display text-lg shadow">
              {user?.fullName ? user.fullName.split(' ').map(n=>n[0]).join('') : 'U'}
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">{user?.fullName || 'Developer Account'}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{user?.email || 'dev@vaultapi.com'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-zinc-400">
            <div className="p-4 bg-[#09090b] border border-white/8 rounded-xl space-y-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Account Role</span>
              <p className="text-zinc-200 text-sm">{user?.role || 'DEVELOPER'}</p>
            </div>
            <div className="p-4 bg-[#09090b] border border-white/8 rounded-xl space-y-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Account ID</span>
              <p className="text-zinc-200 text-sm font-mono truncate">{user?.id || 'vk_usr_acct_xxxxxxxx'}</p>
            </div>
          </div>

          <div className="border-t border-white/5 pt-5 space-y-3 text-xs text-zinc-400 font-medium">
            <div className="flex items-center space-x-2 text-white">
              <Shield className="w-4 h-4 text-blue-500" />
              <h4 className="font-bold">Security Configurations</h4>
            </div>
            <p>
              Your credentials and authorization tokens are signed using JWT. Local sessions are securely encrypted.
              Provider key encryption uses <strong>AES-GCM (256-bit)</strong> with keys configured inside your Docker or platform environments.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
