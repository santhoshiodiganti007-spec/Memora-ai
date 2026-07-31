import React, { useState, useEffect } from 'react';
import { graphAPI } from '../../services/api';
import { Network, RefreshCw, Layers } from 'lucide-react';

const KnowledgeGraphView = () => {
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] });
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);

  const fetchGraph = async () => {
    setLoading(true);
    try {
      const res = await graphAPI.getGraph();
      setGraphData(res.data);
    } catch (err) {
      console.error('Error fetching knowledge graph:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGraph();
  }, []);

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto flex flex-col h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold gradient-text">Knowledge Graph</h2>
          <p className="text-sm text-gray-400">Interactive visual network of entities and relationships mined from your memories.</p>
        </div>

        <button
          onClick={fetchGraph}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl glass-panel text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Graph</span>
        </button>
      </div>

      {/* Graph Visual Canvas */}
      <div className="flex-1 glass-panel rounded-2xl border border-white/10 p-6 relative flex flex-col items-center justify-center min-h-[450px]">
        {loading ? (
          <div className="text-center py-12 text-indigo-400 font-mono animate-pulse">
            Rendering Knowledge Graph topology...
          </div>
        ) : graphData.nodes.length === 0 ? (
          <div className="text-center space-y-2 text-gray-400">
            <Network className="w-12 h-12 mx-auto text-gray-500 opacity-50" />
            <p className="font-semibold text-base">Knowledge Graph empty.</p>
            <p className="text-xs">Add notes or upload files to automatically extract entity nodes and relationships.</p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-wrap gap-6 items-center justify-center p-4">
            {graphData.nodes.map((node) => (
              <div
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`p-4 rounded-2xl cursor-pointer transition-all ${
                  selectedNode?.id === node.id
                    ? 'bg-gradient-to-br from-indigo-600/50 to-blue-600/50 border-2 border-indigo-400 scale-105 shadow-xl shadow-indigo-500/30'
                    : 'glass-panel border border-white/10 hover:border-indigo-500/40 hover:scale-102'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${node.type === 'document' ? 'bg-indigo-400' : 'bg-cyan-400'}`} />
                  <span className="font-bold text-sm text-gray-100">{node.label}</span>
                </div>
                <div className="mt-2 text-[10px] font-mono uppercase text-gray-400">
                  Type: {node.type}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Node detail inspector */}
      {selectedNode && (
        <div className="glass-panel p-4 rounded-xl border border-indigo-500/30 flex items-center justify-between text-xs font-mono">
          <div>
            <span className="text-indigo-300 font-bold">Selected Entity: </span>
            <span className="text-white">{selectedNode.label}</span> ({selectedNode.type})
          </div>
          <button onClick={() => setSelectedNode(null)} className="text-gray-400 hover:text-white">Close</button>
        </div>
      )}
    </div>
  );
};

export default KnowledgeGraphView;
