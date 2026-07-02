import React, { useState } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const UsageChart = ({ data = [], loading = false }) => {
  const [metric, setMetric] = useState('requests'); // 'requests' | 'tokens' | 'cost'

  const formatYAxis = (value) => {
    if (metric === 'cost') {
      return `$${value.toFixed(2)}`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}k`;
    }
    return value;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      const formattedValue = metric === 'cost' 
        ? `$${value.toFixed(4)}` 
        : value.toLocaleString();
      
      return (
        <div className="bg-[#09090b] border border-white/8 text-zinc-200 p-3.5 rounded-xl shadow-2xl text-xs font-semibold space-y-1">
          <p className="text-zinc-500 font-bold">{label}</p>
          <p className="flex items-center space-x-1.5 mt-1 font-bold text-white text-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>
              {metric.charAt(0).toUpperCase() + metric.slice(1)}: {formattedValue}
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 h-[380px] flex flex-col space-y-4 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-6 bg-zinc-800 rounded w-48"></div>
          <div className="h-8 bg-zinc-800 rounded w-36"></div>
        </div>
        <div className="flex-1 bg-[#09090b] rounded-xl border border-white/5"></div>
      </div>
    );
  }

  const metricColors = {
    requests: { stroke: '#3b82f6', fill: 'url(#colorRequests)' },
    tokens: { stroke: '#8b5cf6', fill: 'url(#colorTokens)' },
    cost: { stroke: '#10b981', fill: 'url(#colorCost)' }
  };

  const selectedColor = metricColors[metric];

  return (
    <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[380px] hover:border-white/12 transition-all duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 mb-4">
        <div>
          <h3 className="font-display font-bold text-base text-white">Gateway Activity Timeline</h3>
          <p className="text-xs text-zinc-550 mt-0.5">Observe query rates and costs tracked over time.</p>
        </div>
        
        {/* Metric Selector Tabs */}
        <div className="inline-flex bg-[#18181b] border border-white/8 p-1 rounded-xl text-xs font-bold text-zinc-400">
          <button
            onClick={() => setMetric('requests')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              metric === 'requests' 
                ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                : 'hover:text-white'
            }`}
          >
            Requests
          </button>
          <button
            onClick={() => setMetric('tokens')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              metric === 'tokens' 
                ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                : 'hover:text-white'
            }`}
          >
            Tokens
          </button>
          <button
            onClick={() => setMetric('cost')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              metric === 'cost' 
                ? 'bg-zinc-800 text-white shadow-sm border border-white/5' 
                : 'hover:text-white'
            }`}
          >
            Cost (USD)
          </button>
        </div>
      </div>

      {/* Chart container */}
      <div className="flex-1 w-full text-[10px] font-semibold min-h-0">
        {data.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 italic">
            No telemetry logs available for the selected timeline.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.04)" />
              <XAxis 
                dataKey="date" 
                tickLine={false} 
                axisLine={false} 
                stroke="#52525b" 
                dy={10}
              />
              <YAxis 
                tickLine={false} 
                axisLine={false} 
                stroke="#52525b" 
                dx={-5}
                tickFormatter={formatYAxis} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey={metric} 
                stroke={selectedColor.stroke} 
                strokeWidth={2}
                fillOpacity={1} 
                fill={selectedColor.fill} 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default UsageChart;
