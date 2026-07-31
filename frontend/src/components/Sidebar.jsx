import React from 'react';
import { MessageSquare, UploadCloud, Clock, Network, BarChart3 } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'chat', label: 'AI Memory Chat', icon: MessageSquare, badge: 'RAG' },
    { id: 'upload', label: 'Ingestion Center', icon: UploadCloud },
    { id: 'timeline', label: 'Memory Timeline', icon: Clock },
    { id: 'graph', label: 'Knowledge Graph', icon: Network },
    { id: 'summary', label: 'Daily Summaries', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-white/10 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-6">
        <div className="px-3 pt-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400">Navigation</h2>
        </div>
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/30 to-indigo-600/30 text-white border border-indigo-500/40 shadow-lg shadow-indigo-500/10'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Status Footer */}
      <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400 font-mono">Engine Status</span>
          <span className="flex items-center space-x-1.5 text-emerald-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Online</span>
          </span>
        </div>
        <div className="text-[11px] text-gray-400 font-mono">
          <span>Embeddings: </span>
          <span className="text-gray-300">all-MiniLM-L6-v2</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
