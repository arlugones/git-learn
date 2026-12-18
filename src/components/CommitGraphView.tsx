import React, { useState } from 'react';
import type { GraphCommitNode, GraphSnapshot } from '../data/courseData';
import { GitCommitHorizontal } from 'lucide-react';

interface Props {
  graph: GraphSnapshot;
}

const PAD_X = 72;
const PAD_TOP = 64;
const COL_GAP = 148;
const LANE_GAP = 72;
const NODE_RADIUS = 14;

const LANE_COLORS = ['#1d4ed8', '#e04826', '#15803d'];

function getLaneColor(lane: number): string {
  return LANE_COLORS[lane % LANE_COLORS.length];
}

function getBadgeStyle(kind: 'branch' | 'remote' | 'tag' | 'head-detached'): {
  fill: string;
  stroke: string;
  text: string;
} {
  if (kind === 'remote') {
    return {
      fill: '#eff6ff',
      stroke: '#93c5fd',
      text: '#1e40af',
    };
  }
  if (kind === 'tag') {
    return {
      fill: '#fffbeb',
      stroke: '#fcd34d',
      text: '#92400e',
    };
  }
  if (kind === 'head-detached') {
    return {
      fill: '#fef2ef',
      stroke: '#fca5a5',
      text: '#991b1b',
    };
  }
  return {
    fill: '#ecfdf3',
    stroke: '#86efac',
    text: '#166534',
  };
}

export const CommitGraphView: React.FC<Props> = ({ graph }) => {
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

  if (graph.nodes.length === 0) {
    return (
      <div className="commit-graph-card" aria-label="Visualizador de grafo de commits">
        <div className="commit-graph-header">
          <span className="commit-graph-title">
            <GitCommitHorizontal size={17} className="commit-graph-icon" />
            <span>Grafo de commits</span>
          </span>
          {graph.head && (
            <span className="commit-graph-empty-head">
              HEAD → {graph.head.target}
            </span>
          )}
        </div>
        <div className="commit-graph-empty">
          {graph.head
            ? 'Repositorio inicializado, esperando tu primer commit.'
            : 'Carpeta sin repositorio Git. Ejecuta "git init" para empezar.'}
        </div>
      </div>
    );
  }

  const nodeMap = new Map<string, GraphCommitNode>();
  let maxCol = 0;
  let maxLane = 0;
  for (const node of graph.nodes) {
    nodeMap.set(node.id, node);
    if (node.col > maxCol) maxCol = node.col;
    if (node.lane > maxLane) maxLane = node.lane;
  }

  const width = Math.max(440, PAD_X * 2 + maxCol * COL_GAP);
  const height = PAD_TOP + maxLane * LANE_GAP + 54;

  const getCoords = (node: GraphCommitNode) => ({
    x: PAD_X + node.col * COL_GAP,
    y: PAD_TOP + node.lane * LANE_GAP,
  });

  const activeNode =
    (activeNodeId ? nodeMap.get(activeNodeId) : undefined) ??
    graph.nodes.find((n) => n.highlight) ??
    graph.nodes[graph.nodes.length - 1];

  return (
    <div className="commit-graph-card" aria-label="Visualizador de grafo de commits">
      <div className="commit-graph-header">
        <span className="commit-graph-title">
          <GitCommitHorizontal size={17} className="commit-graph-icon" />
          <span>Grafo de commits</span>
        </span>
        <div className="commit-graph-legend">
          <span className="legend-dot-item">
            <span className="legend-dot" style={{ background: '#1d4ed8' }} />
            principal
          </span>
          <span className="legend-dot-item">
            <span className="legend-dot" style={{ background: '#e04826' }} />
            secundaria / remoto
          </span>
          <span className="legend-dot-item">
            <span className="legend-dot legend-dot-tag" />
            tag
          </span>
        </div>
      </div>

      <div className="commit-graph-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="commit-graph-svg"
          role="img"
          aria-label="Diagrama SVG del historial de commits"
        >
          {/* Edges */}
          {graph.nodes.map((node) =>
            node.parents.map((parentId) => {
              const parent = nodeMap.get(parentId);
              if (!parent) return null;
              const p1 = getCoords(parent);
              const p2 = getCoords(node);
              const midX = (p1.x + p2.x) / 2;
              const pathData = `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`;
              const strokeColor = getLaneColor(
                node.lane !== parent.lane
                  ? Math.max(node.lane, parent.lane)
                  : node.lane
              );
              return (
                <path
                  key={`${parentId}->${node.id}`}
                  d={pathData}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={node.faded ? 2 : 2.75}
                  strokeDasharray={node.faded ? '5 4' : undefined}
                  strokeOpacity={node.faded ? 0.45 : 0.85}
                />
              );
            })
          )}

          {/* Nodes & Ref Badges */}
          {graph.nodes.map((node) => {
            const { x, y } = getCoords(node);
            const color = getLaneColor(node.lane);
            const nodeRefs = graph.refs.filter((r) => r.commitId === node.id);

            const badges: Array<{
              label: string;
              kind: 'branch' | 'remote' | 'tag' | 'head-detached';
            }> = nodeRefs.map((ref) => {
              const isHeadBranch =
                graph.head?.type === 'branch' &&
                graph.head.target === ref.name &&
                ref.kind === 'branch';
              return {
                label: isHeadBranch ? `HEAD → ${ref.name}` : ref.name,
                kind: ref.kind,
              };
            });

            if (
              graph.head?.type === 'detached' &&
              graph.head.target === node.id
            ) {
              badges.unshift({
                label: 'HEAD (detached)',
                kind: 'head-detached',
              });
            }

            return (
              <g
                key={node.id}
                className={node.highlight ? 'graph-node-highlight' : undefined}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setActiveNodeId(node.id)}
                onClick={() => setActiveNodeId(node.id)}
              >
                <title>{`${node.id}: ${node.message}`}</title>

                {badges.map((badge, bIdx) => {
                  const style = getBadgeStyle(badge.kind);
                  const badgeWidth = Math.max(58, badge.label.length * 7.2 + 18);
                  const badgeY = y - NODE_RADIUS - 25 - bIdx * 22;
                  return (
                    <g key={`${node.id}-${badge.label}`}>
                      <rect
                        x={x - badgeWidth / 2}
                        y={badgeY}
                        width={badgeWidth}
                        height={19}
                        rx={5}
                        fill={style.fill}
                        stroke={style.stroke}
                        strokeWidth={1}
                      />
                      <text
                        x={x}
                        y={badgeY + 13}
                        textAnchor="middle"
                        fill={style.text}
                        fontSize="11"
                        fontWeight="600"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        {badge.label}
                      </text>
                    </g>
                  );
                })}

                {node.highlight && (
                  <circle
                    cx={x}
                    cy={y}
                    r={NODE_RADIUS + 6}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeOpacity={0.35}
                  />
                )}

                <circle
                  cx={x}
                  cy={y}
                  r={NODE_RADIUS}
                  fill={node.faded ? '#f1f5f9' : color}
                  stroke={node.faded ? '#64748b' : '#ffffff'}
                  strokeWidth={2.25}
                  strokeDasharray={node.faded ? '3 3' : undefined}
                />

                <text
                  x={x}
                  y={y + NODE_RADIUS + 16}
                  textAnchor="middle"
                  fill={node.faded ? '#64748b' : '#1e293b'}
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="'JetBrains Mono', monospace"
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {activeNode && (
        <div className="commit-graph-inspector">
          <code className="commit-graph-hash">{activeNode.id}</code>
          <span className="commit-graph-msg">{activeNode.message}</span>
        </div>
      )}
    </div>
  );
};
