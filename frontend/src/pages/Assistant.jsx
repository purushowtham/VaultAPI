import React, { useState, useRef, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Bot,
  Send,
  Upload,
  Copy,
  Check,
  Sparkles,
  Coins,
  Scissors,
} from 'lucide-react';
import assistantService from '../services/assistantService';
import toast from 'react-hot-toast';

const TIER_STYLES = {
  LIGHT: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  BALANCED: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  HEAVY: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

const formatCost = (usd) => {
  if (usd >= 0.01) return `$${usd.toFixed(4)}`;
  return `$${usd.toFixed(6)}`;
};

// One assistant reply: token table + recommendation + compressed prompt
const AnalysisCard = ({ analysis }) => {
  const [copied, setCopied] = useState(false);

  const copyCompressed = async () => {
    try {
      await navigator.clipboard.writeText(analysis.compressedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  const saved = analysis.originalChars - analysis.compressedChars;

  return (
    <div className="space-y-4">
      {/* Recommendation banner */}
      <div className="flex items-start space-x-3 p-4 rounded-xl bg-blue-600/10 border border-blue-500/20">
        <Sparkles className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-bold text-white m-0">
            Recommended: {analysis.recommendedProvider}
            <span className="ml-2 text-xs font-semibold text-blue-400">
              {analysis.recommendedModel}
            </span>
            <span
              className={`ml-2 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${
                TIER_STYLES[analysis.complexity] || TIER_STYLES.LIGHT
              }`}
            >
              {analysis.complexity} prompt
            </span>
          </p>
          <p className="text-xs text-zinc-400 mt-1 m-0">{analysis.recommendationReason}</p>
        </div>
      </div>

      {/* Per-model token estimates */}
      <div className="overflow-x-auto rounded-xl border border-white/8">
        <table className="w-full text-left text-xs">
          <thead className="bg-white/5 text-zinc-400 uppercase tracking-wider text-[10px]">
            <tr>
              <th className="px-4 py-2.5 font-bold">Provider</th>
              <th className="px-4 py-2.5 font-bold">Model</th>
              <th className="px-4 py-2.5 font-bold">Tier</th>
              <th className="px-4 py-2.5 font-bold text-right">Tokens</th>
              <th className="px-4 py-2.5 font-bold text-right">Compressed</th>
              <th className="px-4 py-2.5 font-bold text-right">Est. Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {analysis.estimates.map((e) => {
              const recommended = e.provider === analysis.recommendedProvider;
              return (
                <tr
                  key={e.provider}
                  className={recommended ? 'bg-blue-600/10' : 'hover:bg-white/[0.02]'}
                >
                  <td className="px-4 py-2.5 font-bold text-zinc-200">
                    {e.provider}
                    {recommended && (
                      <span className="ml-1.5 text-blue-400 text-[10px] font-bold">★</span>
                    )}
                    {e.configured && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase">
                        key set
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-400">{e.model}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase ${
                        TIER_STYLES[e.tier] || TIER_STYLES.LIGHT
                      }`}
                    >
                      {e.tier}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-zinc-300">
                    {e.estimatedTokens.toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-400">
                    {e.estimatedTokensCompressed.toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-zinc-300">
                    {formatCost(e.estimatedCostUsd)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] text-zinc-500 m-0 -mt-2">
        Token counts and costs are estimates for comparison, not billing. Cost assumes a
        reply about as long as the prompt.
      </p>

      {/* Compressed prompt */}
      <div className="rounded-xl border border-white/8 bg-[#18181b]">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
          <div className="flex items-center space-x-2">
            <Scissors className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-bold text-zinc-200">Compressed prompt</span>
            <span className="text-[10px] font-semibold text-emerald-400">
              {saved > 0
                ? `saved ${saved.toLocaleString()} chars (${analysis.savedPercent}%)`
                : 'already compact — nothing to trim'}
            </span>
          </div>
          <button
            onClick={copyCompressed}
            className="flex items-center space-x-1 px-2 py-1 rounded-lg text-[10px] font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre className="px-4 py-3 text-xs text-zinc-300 whitespace-pre-wrap font-mono m-0 max-h-48 overflow-y-auto">
          {analysis.compressedPrompt}
        </pre>
      </div>
    </div>
  );
};

const AssistantPage = () => {
  const { selectedProject } = useOutletContext();

  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      toast.error('File too large — max 200 KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPrompt(String(reader.result));
      toast.success(`Loaded "${file.name}"`);
    };
    reader.onerror = () => toast.error('Could not read file');
    reader.readAsText(file);
    e.target.value = ''; // allow re-uploading the same file
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    const current = prompt.trim();
    if (!current) return;

    setMessages((prev) => [...prev, { role: 'user', content: current }]);
    setPrompt('');
    setLoading(true);

    try {
      const res = await assistantService.analyzePrompt(current, selectedProject?.id ?? null);
      if (res?.success && res.data) {
        setMessages((prev) => [...prev, { role: 'assistant', analysis: res.data }]);
      } else {
        toast.error('Analysis returned an empty response');
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Prompt analysis failed';
      toast.error(errMsg);
      setMessages((prev) => [...prev, { role: 'system-error', content: errMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-4">
      {/* Page Header */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight m-0">
          Prompt Assistant
        </h1>
        <p className="text-sm text-zinc-400 mt-1 m-0">
          Paste or upload a prompt to see token usage per model, the most efficient model to
          run it on{selectedProject ? ` for "${selectedProject.name}"` : ''}, and a smaller
          version of the prompt with the same meaning.
        </p>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 mb-4">
              <Coins className="w-7 h-7 text-blue-500" />
            </div>
            <p className="text-sm font-bold text-zinc-300 m-0">No prompts analyzed yet</p>
            <p className="text-xs text-zinc-500 mt-1 m-0 max-w-sm">
              Type a prompt below or upload a .txt / .md file. You’ll get per-model token
              estimates, a routing recommendation, and a compressed rewrite.
            </p>
          </div>
        )}

        {messages.map((msg, i) => {
          if (msg.role === 'user') {
            return (
              <div key={i} className="flex justify-end">
                <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-br-md bg-blue-600 text-white text-sm whitespace-pre-wrap break-words">
                  {msg.content.length > 600 ? `${msg.content.slice(0, 600)}…` : msg.content}
                </div>
              </div>
            );
          }
          if (msg.role === 'system-error') {
            return (
              <div key={i} className="flex">
                <div className="max-w-[80%] px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
                  {msg.content}
                </div>
              </div>
            );
          }
          return (
            <div key={i} className="flex items-start space-x-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 shrink-0 mt-1">
                <Bot className="w-4 h-4 text-blue-500" />
              </div>
              <div className="flex-1 min-w-0">
                <AnalysisCard analysis={msg.analysis} />
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20">
              <Bot className="w-4 h-4 text-blue-500 animate-pulse" />
            </div>
            <p className="text-xs text-zinc-400 m-0 animate-pulse">
              Counting tokens across models…
            </p>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleAnalyze}
        className="flex items-end space-x-2 p-3 rounded-2xl bg-[#18181b] border border-white/8"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,text/plain,text/markdown"
          className="hidden"
          onChange={handleUpload}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Upload a prompt file (.txt / .md)"
          className="p-2.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          <Upload className="w-5 h-5" />
        </button>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleAnalyze(e);
            }
          }}
          rows={Math.min(6, Math.max(1, prompt.split('\n').length))}
          placeholder="Paste your prompt here… (Enter to analyze, Shift+Enter for newline)"
          className="flex-1 bg-transparent text-sm text-zinc-200 placeholder-zinc-500 resize-none outline-none py-2.5"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Analyze</span>
        </button>
      </form>
    </div>
  );
};

export default AssistantPage;
