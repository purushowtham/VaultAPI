import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { 
  Plus, 
  ShieldAlert,
  TrendingUp
} from 'lucide-react';
import KeyTable from '../components/KeyTable';
import keyService from '../services/keyService';
import toast from 'react-hot-toast';

const Keys = () => {
  const { selectedProject, projects, projectsLoading } = useOutletContext();
  
  const [keys, setKeys] = useState([]);
  const [quotas, setQuotas] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingQuotas, setLoadingQuotas] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchKeysAndQuotas = async () => {
    try {
      setLoading(true);
      const res = await keyService.getClientKeys();
      if (res && res.success && res.data) {
        const keyList = res.data;
        setKeys(keyList);
        
        // Fetch quotas for all active keys in parallel
        setLoadingQuotas(true);
        const quotaMap = {};
        await Promise.all(
          keyList.map(async (k) => {
            try {
              const quotaRes = await keyService.getClientKeyQuota(k.id);
              if (quotaRes && quotaRes.success && quotaRes.data) {
                quotaMap[k.id] = quotaRes.data;
              }
            } catch (err) {
              console.error(`Failed to fetch quota for key ${k.id}`, err);
            }
          })
        );
        setQuotas(quotaMap);
        setLoadingQuotas(false);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load client keys');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeysAndQuotas();
  }, [projects]);

  const handleGenerateKey = async () => {
    if (!selectedProject) {
      toast.error('Please select or create a project first in the navbar dropdown');
      return;
    }

    try {
      setGenerating(true);
      const res = await keyService.generateClientKey(selectedProject.id);
      if (res && res.success && res.data) {
        toast.success('Client API key generated successfully!');
        fetchKeysAndQuotas();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate key');
    } finally {
      setGenerating(false);
    }
  };

  const handleRevokeKey = async (id) => {
    try {
      const res = await keyService.revokeClientKey(id);
      if (res && res.success) {
        toast.success('API key revoked');
        fetchKeysAndQuotas();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to revoke API key');
    }
  };

  const handleDeleteKey = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this client API key? applications using it will lose access.')) {
      return;
    }
    try {
      const res = await keyService.deleteClientKey(id);
      if (res && res.success) {
        toast.success('API key deleted');
        fetchKeysAndQuotas();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete API key');
    }
  };

  if (projectsLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-zinc-800 rounded w-1/4"></div>
        <div className="h-[250px] bg-[#18181b] border border-white/8 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight m-0">Gateway API Keys</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {selectedProject 
              ? `Manage application access keys and request quotas for ${selectedProject.name}.` 
              : 'Configure gateway access keys.'}
          </p>
        </div>
        
        {selectedProject ? (
          <button
            onClick={handleGenerateKey}
            disabled={generating}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-blue-600/10 flex items-center justify-center space-x-1.5"
          >
            {generating ? (
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Generate Key for {selectedProject.name}</span>
          </button>
        ) : (
          <div className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 font-semibold px-3 py-2 rounded-lg">
            Create or select a project to generate keys
          </div>
        )}
      </div>

      {/* Quota Overview alert info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KeyTable */}
        <div className="lg:col-span-2 space-y-6">
          <KeyTable
            keys={keys}
            quotas={quotas}
            onRevoke={handleRevokeKey}
            onDelete={handleDeleteKey}
            loading={loading}
            loadingQuotas={loadingQuotas}
          />
        </div>

        {/* Quota Policy Panel */}
        <div className="space-y-4">
          <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center space-x-2 text-white">
              <ShieldAlert className="w-5 h-5 text-blue-500" />
              <h3 className="font-display font-bold text-sm">Quota & Rate Limits</h3>
            </div>
            
            <ul className="mt-4 space-y-3.5 text-xs text-zinc-400 font-medium">
              <li className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                <span>
                  <strong>Global Rate Limiter:</strong> All client API keys are rate-limited to <strong>60 requests per minute</strong> by default via Bucket4j.
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                <span>
                  <strong>Daily Hard Cap:</strong> Quotas are limited to <strong>1,000 queries per day</strong> to avoid unexpected API bills.
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                <span>
                  <strong>Monthly Budget:</strong> Key limits are hard-capped at <strong>30,000 queries per month</strong>, automatically resetting at the end of each billing cycle.
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                <span>
                  <strong>Security Policy:</strong> Revoking a key stops any active proxy connections immediately, returning a <code>429 Rate Limit Exceeded</code> or <code>401 Unauthorized</code> to consumers.
                </span>
              </li>
            </ul>
          </div>

          {/* Quick Sandbox Tester Code card */}
          <div className="bg-[#18181b] border border-white/8 text-zinc-300 rounded-2xl p-6 shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <TrendingUp className="w-24 h-24 text-blue-500" />
            </div>
            <h4 className="font-display font-bold text-sm text-white flex items-center space-x-1.5">
              <span>Integrating VaultAPI</span>
            </h4>
            <p className="text-[11px] text-zinc-500 mt-1.5">Run curl commands from your terminal using standard authorization headers.</p>
            
            <pre className="bg-[#09090b]/80 p-3 rounded-lg border border-white/8 text-[10px] font-mono text-zinc-300 mt-4 overflow-x-auto">
{`curl -X POST http://localhost:2005/v1/chat/completions \\
  -H "Authorization: Bearer vk_live_xxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "provider": "GEMINI",
    "prompt": "Hello VaultAPI"
  }'`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Keys;
