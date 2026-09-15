import React from 'react';
import { GraphData } from '../types';
import { Network, ShieldAlert } from 'lucide-react';

interface GraphVisualizerProps {
  graphData: GraphData | null;
  transactionId: string;
}

export const GraphVisualizer: React.FC<GraphVisualizerProps> = ({ graphData, transactionId }) => {
  if (!graphData || !graphData.nodes || graphData.nodes.length === 0) {
    return (
      <div className="glass-panel p-8 rounded-2xl flex flex-col items-center justify-center text-center text-slate-400 min-h-[350px]">
        <Network className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
        <p className="text-sm font-semibold">Graph Topology Loading...</p>
        <p className="text-xs text-slate-500 mt-1">Extracting entity neighborhood for {transactionId}</p>
      </div>
    );
  }

  // Position nodes radially around central transaction node
  const width = 600;
  const height = 350;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 130;

  const centerNode = graphData.nodes.find(n => n.is_center) || graphData.nodes[0];
  const outerNodes = graphData.nodes.filter(n => n.id !== centerNode.id);

  const nodePositions: Record<string, { x: number; y: number }> = {};
  nodePositions[centerNode.id] = { x: centerX, y: centerY };

  outerNodes.forEach((node, idx) => {
    const angle = (idx / outerNodes.length) * 2 * Math.PI - Math.PI / 2;
    nodePositions[node.id] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    };
  });

  const getNodeColor = (type: string, isCenter: boolean, risk?: number) => {
    if (isCenter) {
      return risk && risk > 0.7 ? '#f43f5e' : risk && risk > 0.3 ? '#f59e0b' : '#06b6d4';
    }
    switch (type.toLowerCase()) {
      case 'customer': return '#8b5cf6';
      case 'merchant': return '#f59e0b';
      case 'device': return '#ec4899';
      case 'location': return '#10b981';
      default: return '#64748b';
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          <h4 className="text-sm font-bold text-slate-200 font-heading">Entity Graph Neighborhood Topology</h4>
        </div>
        <span className="text-xs text-cyan-400 font-mono bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
          Multi-Hop Relation Visualizer
        </span>
      </div>

      <div className="relative w-full overflow-hidden bg-slate-950/80 rounded-xl border border-slate-800/60 p-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[320px]">
          <defs>
            <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Draw Connection Edges */}
          {graphData.edges.map((edge, idx) => {
            const posSrc = nodePositions[edge.source];
            const posDst = nodePositions[edge.target];
            if (!posSrc || !posDst) return null;

            return (
              <g key={idx}>
                <line
                  x1={posSrc.x}
                  y1={posSrc.y}
                  x2={posDst.x}
                  y2={posDst.y}
                  stroke="#334155"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                />
              </g>
            );
          })}

          {/* Draw Graph Nodes */}
          {graphData.nodes.map((node) => {
            const pos = nodePositions[node.id];
            if (!pos) return null;

            const color = getNodeColor(node.type, node.is_center, node.risk);
            const r = node.is_center ? 26 : 18;

            return (
              <g key={node.id} className="cursor-pointer group">
                {/* Node Glow Circle */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r + 6}
                  fill={color}
                  fillOpacity="0.25"
                  className="transition-all duration-300 group-hover:r-[34px]"
                />
                {/* Node Main Circle */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill="#0f172a"
                  stroke={color}
                  strokeWidth="3"
                />
                {/* Node Label Text */}
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize={node.is_center ? "11" : "9"}
                  fontWeight="bold"
                  className="font-mono pointer-events-none"
                >
                  {node.name.length > 10 ? `${node.name.substring(0, 8)}...` : node.name}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + r + 14}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                  className="uppercase font-mono tracking-wider pointer-events-none"
                >
                  {node.type}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 flex items-center gap-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] text-slate-300 font-mono">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400"></span> Txn</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-400"></span> Customer</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"></span> Merchant</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400"></span> Device</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> Location</span>
        </div>
      </div>
    </div>
  );
};
