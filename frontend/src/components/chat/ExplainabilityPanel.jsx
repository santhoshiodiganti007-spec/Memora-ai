import React from 'react';
import { X, Sparkles, Database, HelpCircle, Layers, CheckCircle2 } from 'lucide-react';

const ExplainabilityPanel = ({ explainability, isOpen, onClose }) => {
  if (!isOpen || !explainability) return null;

  const { confidence_score, confidence_level, retrieved_sources, selection_rationale, query_processed, embeddings_used } = explainability;

  const getConfidenceBadgeColor = (level) => {
    if (level === 'High') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    if (level === 'Medium') return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    return 'bg-red-500/20 text-red-300 border-red-500/40';
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md glass-panel border-l border-white/10 p-6 overflow-y-auto shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-gray-100">AI Explainability Breakdown</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confidence Meter Card */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 to-slate-900/60 border border-indigo-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-mono text-gray-400">Confidence Rating</span>
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono font-semibold ${getConfidenceBadgeColor(confidence_level)}`}>
              {confidence_level} ({confidence_score}%)
            </span>
          </div>

          {/* Progress Meter Bar */}
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(5, confidence_score))}%` }}
            ></div>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed font-sans">{selection_rationale}</p>
        </div>

        {/* Selection Rationale details */}
        <div className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-gray-400 flex items-center space-x-1.5">
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            <span>Retrieved Source Citations ({retrieved_sources.length})</span>
          </h3>

          <div className="space-y-3">
            {retrieved_sources.map((source, index) => (
              <div key={index} className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/30 transition-all space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-300 truncate max-w-[200px]">
                    [{index + 1}] {source.title}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Match: {(source.similarity_score * 100).toFixed(1)}%
                  </span>
                </div>

                <p className="text-xs text-gray-300 italic bg-black/30 p-2 rounded border border-white/5 line-clamp-3">
                  "{source.content_chunk}"
                </p>

                <p className="text-[11px] text-gray-400 font-sans flex items-start space-x-1">
                  <CheckCircle2 className="w-3 h-3 text-indigo-400 shrink-0 mt-0.5" />
                  <span>{source.relevance_reason}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Metadata */}
        <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono space-y-1 text-gray-400">
          <div><span className="text-gray-400">Query: </span>"{query_processed}"</div>
          <div><span className="text-gray-400">Embeddings: </span>{embeddings_used}</div>
        </div>
      </div>
    </div>
  );
};

export default ExplainabilityPanel;
