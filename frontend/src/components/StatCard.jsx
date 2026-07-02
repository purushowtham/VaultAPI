import React from 'react';

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend = null, // { type: 'up' | 'down', value: '12%' }
  loading = false 
}) => {
  if (loading) {
    return (
      <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 flex flex-col space-y-3 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-4 bg-zinc-800 rounded w-24"></div>
          <div className="h-8 w-8 bg-zinc-800 rounded-lg"></div>
        </div>
        <div className="h-8 bg-zinc-800 rounded w-20"></div>
        <div className="h-3 bg-zinc-800 rounded w-36"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#18181b] border border-white/8 rounded-2xl p-6 shadow-sm hover:border-white/12 transition-all duration-200 flex flex-col justify-between relative overflow-hidden group">
      {/* Accent hover line */}
      <div className="absolute top-0 inset-x-0 h-0.5 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      
      <div className="flex justify-between items-start">
        <div>
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{title}</span>
          <h4 className="font-display font-bold text-2xl md:text-3xl text-white mt-2 tracking-tight">{value}</h4>
        </div>
        {Icon && (
          <div className="p-2.5 bg-[#09090b]/80 border border-white/8 text-blue-500 rounded-xl group-hover:bg-blue-600/10 group-hover:border-blue-500/20 group-hover:scale-105 transition-all">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      
      {(description || trend) && (
        <div className="flex items-center space-x-2 mt-4 pt-3 border-t border-white/5 text-xs text-zinc-400 font-medium">
          {trend && (
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md font-bold ${
              trend.type === 'up' 
                ? 'bg-emerald-500/10 text-emerald-400' 
                : 'bg-rose-500/10 text-rose-400'
            }`}>
              {trend.type === 'up' ? '+' : '-'}{trend.value}
            </span>
          )}
          <span className="truncate">{description}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
