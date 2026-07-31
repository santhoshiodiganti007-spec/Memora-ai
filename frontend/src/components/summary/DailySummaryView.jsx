import React, { useState, useEffect } from 'react';
import { summaryAPI } from '../../services/api';
import { Sparkles, Calendar, TrendingUp, Layers, CheckCircle2 } from 'lucide-react';

const DailySummaryView = () => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await summaryAPI.getDailySummary();
        setSummaryData(res.data);
      } catch (err) {
        console.error('Error fetching daily summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold gradient-text">Daily AI Insights</h2>
        <p className="text-sm text-gray-400">Synthesized daily summary and stats generated from your active personal memory database.</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400 font-mono animate-pulse">
          Generating daily memory summary...
        </div>
      ) : !summaryData ? (
        <div className="glass-panel p-8 text-center text-gray-400 rounded-2xl">
          Failed to load summary data.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Key Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-100">{summaryData.today_memories_count}</p>
                <p className="text-xs font-mono text-gray-400 uppercase">Today's Ingestions</p>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-100">{summaryData.total_memories_count}</p>
                <p className="text-xs font-mono text-gray-400 uppercase">Total Memory Vault</p>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-400">Indexed</p>
                <p className="text-xs font-mono text-gray-400 uppercase">Vector Status</p>
              </div>
            </div>
          </div>

          {/* AI Summary Box */}
          <div className="glass-panel p-6 rounded-2xl border border-indigo-500/30 space-y-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-gray-100">Daily Synthesis ({summaryData.date})</h3>
            </div>

            <p className="text-base text-gray-200 leading-relaxed bg-black/40 p-4 rounded-xl border border-white/5">
              {summaryData.summary}
            </p>

            {/* Topics */}
            {summaryData.key_topics?.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-mono uppercase text-gray-400">Topics Ingested Today</span>
                <div className="flex flex-wrap gap-2">
                  {summaryData.key_topics.map((topic, i) => (
                    <span key={i} className="px-3 py-1 rounded-full text-xs font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      #{topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DailySummaryView;
