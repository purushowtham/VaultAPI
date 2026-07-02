import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

const PROVIDER_COLORS = {
  GEMINI: '#8b5cf6', // Violet
  OPENAI: '#10b981', // Emerald
  GROQ: '#f97316',   // Orange
  ANTHROPIC: '#f43f5e', // Rose
  MISTRAL: '#06b6d4',  // Cyan
  COHERE: '#64748b',   // Slate
};

const DEFAULT_COLORS = ['#3b82f6', '#ec4899', '#eab308', '#a855f7'];

const ProviderChart = ({ data = [], loading = false }) => {
  const chartData = data.map((item) => ({
    name: item.provider,
    value: item.requests || 0,
    tokens: item.tokens || 0,
    cost: item.cost || 0,
  })).filter(item => item.value > 0);

  const getCellColor = (providerName) => {
    return PROVIDER_COLORS[providerName] || DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)];
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const dataObj = payload[0].payload;
      return (
        <div className="bg-[#09090b] border border-white/8 text-zinc-200 p-3.5 rounded-xl shadow-2xl text-xs font-semibold space-y-1">
          <p className="font-bold text-zinc-550">{dataObj.name}</p>
          <p className="flex items-center space-x-1.5 mt-1 font-bold text-white">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCellColor(dataObj.name) }} />
            <span>Requests: {dataObj.value.toLocaleString()}</span>
          </p>
          {dataObj.tokens > 0 && <p className="text-[10px] text-zinc-400 pl-4">Tokens: {dataObj.tokens.toLocaleString()}</p>}
          {dataObj.cost > 0 && <p className="text-[10px] text-zinc-400 pl-4">Cost: ${dataObj.cost.toFixed(4)}</p>}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 h-[380px] flex flex-col space-y-4 animate-pulse">
        <div className="h-6 bg-zinc-800 rounded w-48"></div>
        <div className="flex-1 flex items-center justify-center">
          <div className="h-40 w-40 rounded-full border-[16px] border-zinc-850 border-t-zinc-650 animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[380px] hover:border-white/12 transition-all duration-200">
      <div>
        <h3 className="font-display font-bold text-base text-white">Provider Distribution</h3>
        <p className="text-xs text-zinc-550 mt-0.5">Understand which models process the most queries.</p>
      </div>

      <div className="flex-1 w-full text-[10px] font-semibold min-h-0 relative">
        {chartData.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 italic">
            No query logs available for this project.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="45%"
                innerRadius={65}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getCellColor(entry.name)} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconSize={8}
                iconType="circle"
                wrapperStyle={{ bottom: 0, fontSize: '10px', fontWeight: 'bold' }} 
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default ProviderChart;
