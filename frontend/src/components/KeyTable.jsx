import React, { useState } from 'react';
import { Key, Copy, Check, Trash2, Ban } from 'lucide-react';
import toast from 'react-hot-toast';

const KeyTable = ({ 
  keys = [], 
  quotas = {}, // Map of keyId -> QuotaResponse
  onRevoke, 
  onDelete, 
  loading = false,
  loadingQuotas = false
}) => {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (id, keyValue) => {
    navigator.clipboard.writeText(keyValue);
    setCopiedId(id);
    toast.success('API key copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getProgressPercentage = (used, limit) => {
    if (!limit) return 0;
    return Math.min(Math.round((used / limit) * 100), 100);
  };

  if (loading) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl overflow-hidden animate-pulse">
        <div className="h-12 bg-[#09090b]/80 border-b border-white/8"></div>
        {[1, 2].map((i) => (
          <div key={i} className="h-20 border-b border-white/5 flex items-center px-6 justify-between">
            <div className="h-4 bg-zinc-800 rounded w-1/3"></div>
            <div className="h-4 bg-zinc-800 rounded w-1/4"></div>
            <div className="h-4 bg-zinc-800 rounded w-24"></div>
          </div>
        ))}
      </div>
    );
  }

  if (keys.length === 0) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl p-12 text-center flex flex-col items-center justify-center">
        <div className="p-4 bg-[#09090b]/80 border border-white/8 text-zinc-500 rounded-2xl mb-4">
          <Key className="w-8 h-8" />
        </div>
        <h5 className="font-display font-bold text-lg text-white">No client API keys</h5>
        <p className="text-zinc-400 text-sm mt-1 max-w-sm">Select a project above and generate a client API key to authenticate your applications with the AI Gateway.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#18181b] border border-white/8 rounded-2xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#09090b]/80 border-b border-white/8 text-zinc-500 font-bold text-xs uppercase tracking-wider">
              <th className="px-6 py-4">API Key</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Daily Usage (Quota)</th>
              <th className="px-6 py-4">Monthly Usage (Quota)</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm font-medium text-zinc-300">
            {keys.map((keyObj) => {
              const isActive = keyObj.ative; 
              const quota = quotas[keyObj.id];
              
              const dailyUsed = quota?.dailyUsed ?? 0;
              const dailyLimit = quota?.dailyLimit ?? 1000;
              const monthlyUsed = quota?.monthlyUsed ?? 0;
              const monthlyLimit = quota?.monthlyLimit ?? 30000;

              const dailyPct = getProgressPercentage(dailyUsed, dailyLimit);
              const monthlyPct = getProgressPercentage(monthlyUsed, monthlyLimit);

              return (
                <tr key={keyObj.id} className="hover:bg-[#09090b]/40 transition-colors">
                  {/* API Key value & Copy */}
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <code className="text-xs bg-[#09090b] border border-white/8 px-2.5 py-1.5 rounded-lg font-mono text-zinc-200 tracking-tight">
                        {keyObj.key}
                      </code>
                      <button
                        onClick={() => handleCopy(keyObj.id, keyObj.key)}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
                        title="Copy Key"
                      >
                        {copiedId === keyObj.id ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>

                  {/* Active / Revoked status tag */}
                  <td className="px-6 py-4">
                    {isActive ? (
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-bold border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-rose-500/10 text-rose-400 rounded-full text-xs font-bold border border-rose-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                        <span>Revoked</span>
                      </span>
                    )}
                  </td>

                  {/* Daily Progress */}
                  <td className="px-6 py-4">
                    {loadingQuotas ? (
                      <div className="h-3 bg-zinc-800 rounded w-24 animate-pulse"></div>
                    ) : (
                      <div className="flex flex-col space-y-1.5 max-w-[160px]">
                        <div className="flex justify-between text-[11px] font-bold text-zinc-400">
                          <span>{dailyUsed} / {dailyLimit} reqs</span>
                          <span>{dailyPct}%</span>
                        </div>
                        <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-1.5 rounded-full transition-all duration-500 ${
                              dailyPct > 80 ? 'bg-amber-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${dailyPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  {/* Monthly Progress */}
                  <td className="px-6 py-4">
                    {loadingQuotas ? (
                      <div className="h-3 bg-zinc-800 rounded w-24 animate-pulse"></div>
                    ) : (
                      <div className="flex flex-col space-y-1.5 max-w-[160px]">
                        <div className="flex justify-between text-[11px] font-bold text-zinc-400">
                          <span>{monthlyUsed} / {monthlyLimit} reqs</span>
                          <span>{monthlyPct}%</span>
                        </div>
                        <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-1.5 rounded-full transition-all duration-500 ${
                              monthlyPct > 80 ? 'bg-amber-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${monthlyPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  {/* Action buttons */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {isActive && (
                        <button
                          onClick={() => onRevoke(keyObj.id)}
                          className="p-1.5 text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                          title="Revoke API Key"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onDelete(keyObj.id)}
                        className="p-1.5 text-rose-500 hover:text-rose-455 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Delete API Key"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default KeyTable;
