import React, { useState, useEffect } from 'react';
import { memoriesAPI } from '../../services/api';
import { FileText, UploadCloud, Image as ImageIcon, Mic, Trash2, Calendar, Search } from 'lucide-react';

const MemoryTimeline = () => {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');

  const fetchMemories = async () => {
    setLoading(true);
    try {
      const res = await memoriesAPI.getMemories({
        content_type: filterType === 'all' ? undefined : filterType,
      });
      setMemories(res.data);
    } catch (err) {
      console.error('Error loading timeline memories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, [filterType]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this memory item and purge its vector embeddings?')) return;
    try {
      await memoriesAPI.deleteMemory(id);
      setMemories((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error('Error deleting memory:', err);
    }
  };

  const getIcon = (type) => {
    if (type === 'image') return <ImageIcon className="w-5 h-5 text-purple-400" />;
    if (type === 'audio') return <Mic className="w-5 h-5 text-cyan-400" />;
    if (type === 'pdf' || type === 'document') return <UploadCloud className="w-5 h-5 text-blue-400" />;
    return <FileText className="w-5 h-5 text-indigo-400" />;
  };

  const filteredMemories = memories.filter(
    (m) =>
      m.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.content.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold gradient-text">Memory Timeline</h2>
          <p className="text-sm text-gray-400">Chronological history of recorded notes, documents, and media vectors.</p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-2">
          {['all', 'note', 'document', 'image', 'audio'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono capitalize transition-all cursor-pointer ${
                filterType === type
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'text-gray-400 hover:bg-white/5'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Search Input */}
      <div className="relative">
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filter timeline memories by title or keyword..."
          className="w-full bg-slate-900/80 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-200 focus:outline-none focus:border-indigo-500"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
      </div>

      {/* Timeline List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400 font-mono animate-pulse">Loading memory timeline...</div>
      ) : filteredMemories.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl text-gray-400 space-y-2">
          <Calendar className="w-10 h-10 mx-auto text-gray-400 opacity-50" />
          <p className="text-base font-semibold">No memories recorded yet.</p>
          <p className="text-xs">Use the Ingestion Center tab to record your first note or file!</p>
        </div>
      ) : (
        <div className="relative border-l-2 border-white/10 ml-4 pl-6 space-y-6">
          {filteredMemories.map((memory) => (
            <div key={memory.id} className="relative group">
              {/* Dot Icon */}
              <div className="absolute -left-[35px] top-1.5 w-8 h-8 rounded-xl glass-panel border border-white/10 flex items-center justify-center shadow-md">
                {getIcon(memory.content_type)}
              </div>

              {/* Memory Card */}
              <div className="glass-panel p-5 rounded-2xl border border-white/10 glass-panel-hover space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-gray-100">{memory.title}</h3>
                    <div className="flex items-center space-x-3 text-[11px] font-mono text-gray-400 mt-1">
                      <span className="uppercase px-2 py-0.5 rounded bg-white/5 border border-white/10 text-indigo-300">
                        {memory.content_type}
                      </span>
                      <span>{new Date(memory.created_at).toLocaleString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(memory.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 transition-all p-1.5"
                    title="Delete Memory"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-gray-300 leading-relaxed bg-black/30 p-3 rounded-xl border border-white/5">
                  {memory.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MemoryTimeline;
