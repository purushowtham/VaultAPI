import React, { useState, useEffect } from 'react';
import { useOutletContext, useNavigate, Link } from 'react-router-dom';
import { 
  FolderKanban, 
  KeyRound, 
  Activity, 
  Coins, 
  DollarSign, 
  ArrowUpRight, 
  Plus, 
  HelpCircle,
  TrendingUp
} from 'lucide-react';
import StatCard from '../components/StatCard';
import UsageChart from '../components/charts/UsageChart';
import ProviderChart from '../components/charts/ProviderChart';
import analyticsService from '../services/analyticsService';
import keyService from '../services/keyService';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { selectedProject, projects, projectsLoading } = useOutletContext();
  const navigate = useNavigate();

  // Metrics states
  const [totalKeys, setTotalKeys] = useState(0);
  const [summary, setSummary] = useState({ requests: 0, tokens: 0, cost: 0.0 });
  const [providerStats, setProviderStats] = useState([]);
  const [timelineData, setTimelineData] = useState([]);
  
  // Loading states
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);

  // Fetch API Keys count globally
  const fetchGlobalKeysCount = async () => {
    try {
      const res = await keyService.getClientKeys();
      if (res && res.success && res.data) {
        setTotalKeys(res.data.length);
      }
    } catch (err) {
      console.error('Failed to fetch keys count', err);
    }
  };

  // Fetch project-specific analytics
  const fetchProjectAnalytics = async (projectId) => {
    try {
      setLoadingCharts(true);
      
      // Fetch summary
      const summaryRes = await analyticsService.getSummary(projectId);
      if (summaryRes && summaryRes.success && summaryRes.data) {
        setSummary(summaryRes.data);
      } else {
        setSummary({ requests: 0, tokens: 0, cost: 0.0 });
      }

      // Fetch provider distribution
      const providerRes = await analyticsService.getProviders(projectId);
      if (providerRes && providerRes.success && providerRes.data) {
        setProviderStats(providerRes.data);
      } else {
        setProviderStats([]);
      }

      // Fetch timeline points
      const timelineRes = await analyticsService.getTimeline(projectId);
      if (timelineRes && timelineRes.success && timelineRes.data) {
        // Format dates for display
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
      console.error(`Failed to fetch analytics for project ${projectId}`, err);
    } finally {
      setLoadingCharts(false);
    }
  };

  useEffect(() => {
    fetchGlobalKeysCount();
  }, [projects]);

  useEffect(() => {
    if (selectedProject) {
      setLoadingStats(true);
      fetchProjectAnalytics(selectedProject.id);
      setLoadingStats(false);
    } else {
      setSummary({ requests: 0, tokens: 0, cost: 0.0 });
      setProviderStats([]);
      setTimelineData([]);
      setLoadingStats(false);
      setLoadingCharts(false);
    }
  }, [selectedProject]);

  const handleRefresh = async () => {
    if (selectedProject) {
      toast.promise(
        Promise.all([
          fetchGlobalKeysCount(),
          fetchProjectAnalytics(selectedProject.id)
        ]),
        {
          loading: 'Refreshing analytics...',
          success: 'Metrics updated!',
          error: 'Failed to update metrics'
        }
      );
    }
  };

  if (projectsLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-zinc-800 rounded w-1/4 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-28 bg-[#18181b] border border-white/8 rounded-2xl animate-pulse"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[350px] bg-[#18181b] border border-white/8 rounded-2xl animate-pulse"></div>
          <div className="h-[350px] bg-[#18181b] border border-white/8 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  // If no projects exist
  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] p-8 text-center bg-[#18181b] border border-white/8 rounded-2xl shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-500 flex items-center justify-center mb-6">
          <FolderKanban className="w-8 h-8" />
        </div>
        <h2 className="font-display font-bold text-2xl text-white tracking-tight">Welcome to VaultAPI AI Gateway</h2>
        <p className="text-zinc-400 max-w-md mt-2 text-sm">
          Get started by setting up your first project. A project groups your AI keys, sets rate limits, and aggregates usage statistics.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => {
              navigate('/projects');
            }}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-blue-600/10 flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Project</span>
          </button>
          <Link
            to="/settings"
            className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold rounded-xl text-sm transition-all flex items-center space-x-2 border border-white/5"
          >
            <HelpCircle className="w-4 h-4 text-zinc-400" />
            <span>Learn More</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight m-0">
            {selectedProject ? `${selectedProject.name} Overview` : 'Dashboard Overview'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {selectedProject 
              ? `Real-time analytics and gateway operations for ${selectedProject.name}.`
              : 'Switch projects in the navbar to filter logs.'}
          </p>
        </div>
        
        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={handleRefresh}
            className="px-3.5 py-2 bg-[#18181b] border border-white/8 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-xl font-bold transition-all shadow-sm flex items-center space-x-1.5"
          >
            <Activity className="w-3.5 h-3.5 text-blue-500" />
            <span>Refresh Analytics</span>
          </button>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Projects"
          value={projects.length}
          icon={FolderKanban}
          description="Active workspaces"
          loading={loadingStats}
        />
        <StatCard
          title="Client API Keys"
          value={totalKeys}
          icon={KeyRound}
          description="Issued access credentials"
          loading={loadingStats}
        />
        <StatCard
          title="Total Requests"
          value={summary.requests.toLocaleString()}
          icon={Activity}
          description="Gateway completions logged"
          trend={{ type: 'up', value: 'Recent' }}
          loading={loadingStats}
        />
        <StatCard
          title="Total Tokens"
          value={summary.tokens >= 1000 ? `${(summary.tokens / 1000).toFixed(1)}k` : summary.tokens}
          icon={Coins}
          description="Consumed input/output tokens"
          loading={loadingStats}
        />
        <StatCard
          title="Estimated Cost"
          value={`$${summary.cost.toFixed(2)}`}
          icon={DollarSign}
          description="Accrued model billing"
          loading={loadingStats}
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UsageChart data={timelineData} loading={loadingCharts} />
        </div>
        <div>
          <ProviderChart data={providerStats} loading={loadingCharts} />
        </div>
      </div>

      {/* Quick Links / Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col justify-between">
          <div>
            <h4 className="font-display font-bold text-sm text-white">Quick Integration</h4>
            <p className="text-xs text-zinc-400 mt-1.5">Configure model provider API keys and generate gateway access tokens to start prompting models.</p>
          </div>
          <button 
            onClick={() => navigate('/projects')}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center space-x-1 mt-4 group w-fit"
          >
            <span>Set provider keys</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
        
        <div className="flex flex-col justify-between border-t md:border-t-0 md:border-x border-white/5 pt-4 md:pt-0 md:px-6">
          <div>
            <h4 className="font-display font-bold text-sm text-white">API Access & Quotas</h4>
            <p className="text-xs text-zinc-400 mt-1.5">Establish daily and monthly request quotas to protect billing from unauthorized use or spikes.</p>
          </div>
          <button 
            onClick={() => navigate('/keys')}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center space-x-1 mt-4 group w-fit"
          >
            <span>Issue client key</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
        
        <div className="flex flex-col justify-between border-t md:border-t-0 pt-4 md:pt-0 md:pl-6">
          <div>
            <h4 className="font-display font-bold text-sm text-white">Live API Tester</h4>
            <p className="text-xs text-zinc-400 mt-1.5">Try the AI playground in settings to test Gemini or OpenAI configurations without writing any code.</p>
          </div>
          <button 
            onClick={() => navigate('/settings')}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center space-x-1 mt-4 group w-fit"
          >
            <span>Open live playground</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
