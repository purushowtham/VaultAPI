import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { 
  BarChart3, 
  Activity, 
  Coins, 
  DollarSign, 
  Bot
} from 'lucide-react';
import UsageChart from '../components/charts/UsageChart';
import ProviderChart from '../components/charts/ProviderChart';
import analyticsService from '../services/analyticsService';
import toast from 'react-hot-toast';

const Analytics = () => {
  const { selectedProject, projects, projectsLoading } = useOutletContext();
  
  // Period states: 'live' (timeline) | 'daily' | 'weekly' | 'monthly'
  const [period, setPeriod] = useState('daily');
  const [periodSummary, setPeriodSummary] = useState({ requests: 0, tokens: 0, cost: 0.0 });
  const [providerStats, setProviderStats] = useState([]);
  const [timelineData, setTimelineData] = useState([]);
  
  // Loading states
  const [loading, setLoading] = useState(true);

  const fetchAnalyticsData = async (projectId, timePeriod) => {
    try {
      setLoading(true);
      
      // 1. Fetch period summary (daily, weekly, monthly)
      let summaryRes;
      if (timePeriod === 'daily') {
        summaryRes = await analyticsService.getDaily(projectId);
      } else if (timePeriod === 'weekly') {
        summaryRes = await analyticsService.getWeekly(projectId);
      } else {
        summaryRes = await analyticsService.getMonthly(projectId);
      }

      if (summaryRes && summaryRes.success && summaryRes.data) {
        setPeriodSummary(summaryRes.data);
      } else {
        setPeriodSummary({ requests: 0, tokens: 0, cost: 0.0 });
      }

      // 2. Fetch provider stats
      const providerRes = await analyticsService.getProviders(projectId);
      if (providerRes && providerRes.success && providerRes.data) {
        setProviderStats(providerRes.data);
      } else {
        setProviderStats([]);
      }

      // 3. Fetch timeline data
      const timelineRes = await analyticsService.getTimeline(projectId);
      if (timelineRes && timelineRes.success && timelineRes.data) {
        const formattedData = timelineRes.data.map(point => {
          try {
            const dateObj = new Date(point.date);
            return {
              ...point,
              date: dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            };
          } catch {
            return point;
          }
        });
        setTimelineData(formattedData);
      } else {
        setTimelineData([]);
      }

    } catch (err) {
      console.error(err);
      toast.error('Failed to load analytics details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProject) {
      fetchAnalyticsData(selectedProject.id, period);
    } else {
      setPeriodSummary({ requests: 0, tokens: 0, cost: 0.0 });
      setProviderStats([]);
      setTimelineData([]);
      setLoading(false);
    }
  }, [selectedProject, period]);

  const getProviderBadgeColor = (provider) => {
    const colors = {
      GEMINI: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      OPENAI: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      GROQ: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      ANTHROPIC: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    };
    return colors[provider] || 'bg-zinc-800 text-zinc-300 border-white/5';
  };

  if (projectsLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-zinc-800 rounded w-1/4"></div>
        <div className="h-[300px] bg-[#18181b] rounded-2xl"></div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[60vh]">
        <div className="p-4 bg-[#09090b]/80 border border-white/8 text-zinc-500 rounded-2xl mb-4">
          <BarChart3 className="w-8 h-8" />
        </div>
        <h3 className="font-display font-bold text-lg text-white">No project selected</h3>
        <p className="text-zinc-400 text-sm mt-1 max-w-sm">Create a project in projects view to begin logging API telemetry.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight m-0">Gateway Telemetry</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {selectedProject ? `Telemetry logs and provider usage maps for project "${selectedProject.name}".` : 'Configure your analytics scopes.'}
          </p>
        </div>

        {selectedProject && (
          <div className="inline-flex bg-[#18181b] border border-white/8 p-1 rounded-xl text-xs font-bold text-zinc-400">
            <button
              onClick={() => setPeriod('daily')}
              className={`px-3.5 py-2 rounded-lg transition-all ${
                period === 'daily' 
                  ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                  : 'hover:text-white'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setPeriod('weekly')}
              className={`px-3.5 py-2 rounded-lg transition-all ${
                period === 'weekly' 
                  ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                  : 'hover:text-white'
              }`}
            >
              This Week
            </button>
            <button
              onClick={() => setPeriod('monthly')}
              className={`px-3.5 py-2 rounded-lg transition-all ${
                period === 'monthly' 
                  ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                  : 'hover:text-white'
              }`}
            >
              This Month
            </button>
          </div>
        )}
      </div>

      {/* Main summary values */}
      {selectedProject && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Requests ({period})</span>
                <h3 className="font-display font-bold text-2xl text-white tracking-tight">
                  {loading ? '...' : periodSummary.requests.toLocaleString()}
                </h3>
              </div>
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
                <Activity className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Tokens ({period})</span>
                <h3 className="font-display font-bold text-2xl text-white tracking-tight">
                  {loading ? '...' : periodSummary.tokens >= 1000 ? `${(periodSummary.tokens / 1000).toFixed(1)}k` : periodSummary.tokens}
                </h3>
              </div>
              <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
                <Coins className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Billing ({period})</span>
                <h3 className="font-display font-bold text-2xl text-white tracking-tight">
                  {loading ? '...' : `$${periodSummary.cost.toFixed(4)}`}
                </h3>
              </div>
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <UsageChart data={timelineData} loading={loading} />
            </div>
            <div>
              <ProviderChart data={providerStats} loading={loading} />
            </div>
          </div>

          {/* Detailed Provider Breakdown Table */}
          <div className="bg-[#18181b] border border-white/8 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-white">Model Telemetry Details</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Aggregates usage metrics segmented by registered model provider.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-[#09090b]/80 border-b border-white/8 text-zinc-500 font-bold text-xs uppercase tracking-wider">
                    <th className="px-6 py-4">Provider</th>
                    <th className="px-6 py-4">Total Requests</th>
                    <th className="px-6 py-4">Prompt Tokens</th>
                    <th className="px-6 py-4">Total Tokens</th>
                    <th className="px-6 py-4 text-right">Cost (USD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm font-medium text-zinc-350">
                  {providerStats.map((prov) => (
                    <tr key={prov.provider} className="hover:bg-[#09090b]/40 transition-colors">
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 border rounded-lg text-xs font-bold uppercase tracking-wide ${getProviderBadgeColor(prov.provider)}`}>
                          <Bot className="w-3.5 h-3.5 mr-1" />
                          <span>{prov.provider}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">
                        {prov.requests.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-zinc-400">
                        {(prov.promptTokens ?? Math.round(prov.tokens * 0.6)).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-zinc-400 font-semibold">
                        {prov.tokens.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right text-emerald-400 font-bold">
                        ${prov.cost ? prov.cost.toFixed(4) : '0.0000'}
                      </td>
                    </tr>
                  ))}
                  {providerStats.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-zinc-500 italic">
                        No model activities recorded for this project workspace.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
