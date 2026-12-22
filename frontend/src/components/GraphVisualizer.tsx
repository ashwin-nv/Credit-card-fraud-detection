import React, { useState } from 'react';
import { GraphData, GraphNode } from '../types';
import { Network, ZoomIn, ZoomOut, RotateCcw, Info } from 'lucide-react';

interface GraphVisualizerProps {
  graphData: GraphData | null;
  transactionId: string;
}

const NODE_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  transaction: { color: '#97144D', bg: '#FDF0F6', label: 'Transaction' },
  customer: { color: '#10233F', bg: '#F1F5F9', label: 'Customer' },
  merchant: { color: '#97144D', bg: '#FDF0F6', label: 'Merchant' },
  device: { color: '#D63384', bg: '#FDF2F8', label: 'Device' },
  location: { color: '#15803D', bg: '#F0FDF4', label: 'Location' },
};

export const GraphVisualizer: React.FC<GraphVisualizerProps> = ({ graphData, transactionId }) => {
  const [zoom, setZoom] = useState(1);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  if (!graphData || !graphData.nodes || graphData.nodes.length === 0) {
    return (
      <div className="aegis-card p-10 flex flex-col items-center justify-center text-center text-[#64748B] min-h-[380px]">
        <Network className="w-11 h-11 text-slate-300 mb-3" aria-hidden="true" />
        <p className="text-sm font-bold text-[#10233F]">Loading Entity Graph Topology</p>
        <p className="text-xs mt-1">Extracting neighborhood relationships for {transactionId}</p>
      </div>
    );
  }

  const width = 680;
  const height = 400;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(142, Math.max(115, graphData.nodes.length * 24));

  const centerNode = graphData.nodes.find((n) => n.is_center) || graphData.nodes[0];
  const outerNodes = graphData.nodes.filter((n) => n.id !== centerNode.id);

  const nodePositions: Record<string, { x: number; y: number }> = {};
  nodePositions[centerNode.id] = { x: centerX, y: centerY };

  outerNodes.forEach((node, idx) => {
    const angle = (idx / Math.max(outerNodes.length, 1)) * 2 * Math.PI - Math.PI / 2;
    nodePositions[node.id] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });

  const getNodeAppearance = (node: GraphNode) => {
    if (node.is_center) {
      const risk = node.risk ?? 0;
      if (risk > 0.7) return { stroke: '#DC2626', fill: '#FEF2F2', text: '#991B1B' };
      if (risk > 0.3) return { stroke: '#D97706', fill: '#FFFBEB', text: '#92400E' };
      return { stroke: '#15803D', fill: '#F0FDF4', text: '#166534' };
    }
    const style = NODE_STYLES[node.type.toLowerCase()] || {
      color: '#64748B',
      bg: '#F8FAFC',
      label: node.type,
    };
    return { stroke: style.color, fill: style.bg, text: style.color };
  };

  return (
    <div className="aegis-card overflow-hidden">
      {/* Header Toolbar */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-[#FDF0F6] border border-[#F3C7DC] text-[#97144D]">
            <Network className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#10233F] font-heading">
              Entity Graph Neighborhood Topology
            </h3>
            <p className="text-[11px] text-[#64748B]">
              {graphData.nodes.length} entities • {graphData.edges.length} relationships
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            title="Zoom out"
            aria-label="Zoom out graph"
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#475569] hover:bg-slate-50 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono text-[#64748B] w-11 text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
            title="Zoom in"
            aria-label="Zoom in graph"
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#475569] hover:bg-slate-50 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setSelectedNode(null);
            }}
            title="Reset view"
            aria-label="Reset graph view"
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#475569] hover:bg-slate-50 transition-colors ml-1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Light Graph Canvas */}
      <div className="relative bg-[#FAFBFD] aegis-dot-grid overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-[360px] sm:h-[390px] transition-transform duration-200 origin-center"
          style={{ transform: `scale(${zoom})` }}
          role="img"
          aria-label={`Entity relationship graph centered on transaction ${transactionId}`}
        >
          <defs>
            <marker
              id="edgeArrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
            </marker>
          </defs>

          {/* Relationship Edges & Labels */}
          {graphData.edges.map((edge, idx) => {
            const posSrc = nodePositions[edge.source];
            const posDst = nodePositions[edge.target];
            if (!posSrc || !posDst) return null;

            const midX = (posSrc.x + posDst.x) / 2;
            const midY = (posSrc.y + posDst.y) / 2;
            const label = edge.relation ? edge.relation.replace(/_/g, ' ') : '';

            return (
              <g key={`${edge.source}-${edge.target}-${idx}`}>
                <line
                  x1={posSrc.x}
                  y1={posSrc.y}
                  x2={posDst.x}
                  y2={posDst.y}
                  stroke="#CBD5E1"
                  strokeWidth="2"
                />
                {label && (
                  <g>
                    <rect
                      x={midX - label.length * 3.1 - 6}
                      y={midY - 9}
                      width={label.length * 6.2 + 12}
                      height={18}
                      rx={9}
                      fill="#FFFFFF"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={midX}
                      y={midY + 3}
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="8.5"
                      fontWeight="600"
                      className="font-sans tracking-wide pointer-events-none"
                    >
                      {label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {graphData.nodes.map((node) => {
            const pos = nodePositions[node.id];
            if (!pos) return null;

            const app = getNodeAppearance(node);
            const r = node.is_center ? 32 : 24;
            const isSelected = selectedNode?.id === node.id;
            const shortName =
              node.name.length > 11 ? `${node.name.substring(0, 9)}…` : node.name;

            return (
              <g
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode(node);
                  }
                }}
              >
                {/* Selection / Emphasis Halo */}
                {(node.is_center || isSelected) && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 8}
                    fill={app.stroke}
                    fillOpacity={isSelected ? 0.16 : 0.1}
                  />
                )}
                {/* Node Circle */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill="#FFFFFF"
                  stroke={app.stroke}
                  strokeWidth={isSelected || node.is_center ? 3.2 : 2.4}
                />
                <circle cx={pos.x} cy={pos.y} r={r - 5} fill={app.fill} />
                {/* Node Text */}
                <text
                  x={pos.x}
                  y={pos.y + 3}
                  textAnchor="middle"
                  fill={app.text}
                  fontSize={node.is_center ? '9.5' : '8.5'}
                  fontWeight="700"
                  className="font-mono pointer-events-none"
                >
                  {shortName}
                </text>
                {/* Type Pill below Node */}
                <rect
                  x={pos.x - 34}
                  y={pos.y + r + 5}
                  width={68}
                  height={17}
                  rx={8.5}
                  fill={app.stroke}
                />
                <text
                  x={pos.x}
                  y={pos.y + r + 16.5}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="700"
                  className="uppercase tracking-wider font-sans pointer-events-none"
                >
                  {node.type}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Inspector Overlay */}
        {selectedNode && (
          <div className="absolute top-3 right-3 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-3 w-56 text-xs animate-fade-in">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#97144D]">
                <Info className="w-3 h-3" aria-hidden="true" />
                {selectedNode.type}
              </span>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-slate-600 text-[11px] font-semibold"
              >
                Close
              </button>
            </div>
            <p className="font-mono font-bold text-[#10233F] break-all">{selectedNode.id}</p>
            {selectedNode.name !== selectedNode.id && (
              <p className="text-[#64748B] mt-0.5">{selectedNode.name}</p>
            )}
            {selectedNode.risk !== undefined && (
              <p className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[#64748B]">Risk Score</span>
                <span className="font-mono font-bold text-[#97144D]">
                  {(selectedNode.risk * 100).toFixed(1)}%
                </span>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Legend Bar */}
      <div className="px-5 py-3 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#475569]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
            Transaction (High Risk)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" aria-hidden="true" />
            Transaction (Medium)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10233F]" aria-hidden="true" />
            Customer
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#97144D]" aria-hidden="true" />
            Merchant
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D63384]" aria-hidden="true" />
            Device
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" aria-hidden="true" />
            Location
          </span>
        </div>
        <span className="text-[#64748B]">Click any node to inspect details</span>
      </div>
    </div>
  );
};
