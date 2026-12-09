import React, { useMemo } from 'react';
import { GitBranch } from 'lucide-react';
import type { FlowchartEdge, FlowchartGraph, FlowchartNode } from '@/types/visualizer';

interface ExecutionFlowchartProps {
  graph?: FlowchartGraph;
  activeNodeId?: string;
  activeBranch?: 'yes' | 'no' | 'loop' | null;
  visitedNodeIds: Set<string>;
  activeLine?: number;
  hasError?: boolean;
  onSelectLine?: (line: number) => void;
}

interface PositionedNode {
  node: FlowchartNode;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ExecutionFlowchart: React.FC<ExecutionFlowchartProps> = ({
  graph,
  activeNodeId,
  activeBranch,
  visitedNodeIds,
  activeLine,
  hasError,
  onSelectLine,
}) => {
  const layout = useMemo(() => {
    const rawNodes = graph?.nodes || [];
    const rawEdges = graph?.edges || [];
    if (rawNodes.length === 0) {
      return { positioned: [] as PositionedNode[], edges: [] as FlowchartEdge[], width: 420, height: 220, posById: new Map<string, PositionedNode>() };
    }

    // Separate main-flow nodes from inner function body nodes cleanly
    const mainNodes = rawNodes.filter((n) => !n.scope || n.scope === '<module>');
    const fnNodes = rawNodes.filter((n) => n.scope && n.scope !== '<module>');

    const cxMain = fnNodes.length > 0 ? 185 : 220;
    const cxFn = 420;
    const positioned: PositionedNode[] = [];
    const posById = new Map<string, PositionedNode>();

    // Track horizontal offsets slightly for True / False sub-branches where appropriate
    const noTargetIds = new Set(rawEdges.filter((e) => e.kind === 'no').map((e) => e.to));
    const yesTargetIds = new Set(rawEdges.filter((e) => e.kind === 'yes').map((e) => e.to));

    let curY = 28;
    const rowGap = 72;

    mainNodes.forEach((node) => {
      const isPill = node.kind === 'start' || node.kind === 'end';
      const isDiamond = node.kind === 'decision';
      const w = isPill ? 104 : isDiamond ? 184 : 182;
      const h = isPill ? 36 : isDiamond ? 66 : 42;

      let xOffset = 0;
      if (!isPill && !isDiamond && yesTargetIds.has(node.id) && !noTargetIds.has(node.id)) {
        // Slightly emphasize branch paths if this node has a sibling No branch
        const parentDecision = rawEdges.find((e) => e.to === node.id && e.kind === 'yes')?.from;
        const hasSiblingNo = parentDecision && rawEdges.some((e) => e.from === parentDecision && e.kind === 'no' && e.to !== 'end');
        if (hasSiblingNo) xOffset = -72;
      } else if (!isPill && noTargetIds.has(node.id) && !yesTargetIds.has(node.id)) {
        const parentDecision = rawEdges.find((e) => e.to === node.id && e.kind === 'no')?.from;
        const hasSiblingYes = parentDecision && rawEdges.some((e) => e.from === parentDecision && e.kind === 'yes');
        if (hasSiblingYes) xOffset = 78;
      }

      const item: PositionedNode = {
        node,
        x: cxMain + xOffset,
        y: curY + h / 2,
        w,
        h,
      };
      positioned.push(item);
      posById.set(node.id, item);
      curY += h + (isDiamond ? 38 : 28);
    });

    // Position function-scope nodes in right lane if any functions exist
    let fnY = 44;
    fnNodes.forEach((node) => {
      const isDiamond = node.kind === 'decision';
      const w = isDiamond ? 168 : 172;
      const h = isDiamond ? 62 : 40;
      const item: PositionedNode = {
        node,
        x: cxFn,
        y: fnY + h / 2,
        w,
        h,
      };
      positioned.push(item);
      posById.set(node.id, item);
      fnY += h + 28;
    });

    // Connect function steps cleanly in right lane if edges don't cross scopes
    const totalH = Math.max(curY + 24, fnY + 30, 260);
    const totalW = fnNodes.length > 0 ? 550 : 440;

    return { positioned, edges: rawEdges, width: totalW, height: totalH, posById, hasFnLane: fnNodes.length > 0, rowGap };
  }, [graph]);

  const activeNode = layout.positioned.find((p) => p.node.id === activeNodeId)?.node;

  return (
    <div className="bloom-card p-4 sm:p-5 h-full flex flex-col justify-between gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-[#EDE5FF] text-[#6540D7] flex items-center justify-center">
            <GitBranch className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#171936]">Execution Flow</h2>
            <p className="text-[11px] text-[#5B5E7B]">Live flowchart generated from your Python code</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold">
          {activeBranch === 'yes' && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#E2F6EA] text-emerald-700 border border-emerald-200">
              Branch: True / Yes →
            </span>
          )}
          {activeBranch === 'no' && (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              Branch: False / No →
            </span>
          )}
          {activeBranch === 'loop' && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#5E3AC4] border border-[#D4C4FF]">
              ↺ Loop Iteration
            </span>
          )}
          {hasError && (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white">
              Error Stop
            </span>
          )}
          {!activeBranch && !hasError && activeNode && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8FF] border border-[#E2D6FF] text-[#5E3AC4]">
              Active: Line {activeLine || activeNode.line}
            </span>
          )}
        </div>
      </div>

      {/* Responsive Scrollable SVG Canvas */}
      <div className="rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] overflow-auto max-h-[380px] flex justify-center p-2">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="w-full max-w-[540px] h-auto select-none"
          style={{ minHeight: Math.min(340, layout.height) }}
          role="img"
          aria-label="Dynamic Python Execution Flowchart"
        >
          <defs>
            <marker id="arrow-default" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#64748B" />
            </marker>
            <marker id="arrow-yes" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#10B981" />
            </marker>
            <marker id="arrow-no" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#EC4899" />
            </marker>
            <marker id="arrow-loop" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#7D5CF0" />
            </marker>
            <filter id="active-glow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#7D5CF0" floodOpacity="0.48" />
            </filter>
          </defs>

          {/* Function sub-flow lane title if functions exist */}
          {layout.hasFnLane && (
            <g>
              <rect
                x={318}
                y={10}
                width={215}
                height={layout.height - 20}
                rx={16}
                fill="#FFFFFF"
                fillOpacity={0.75}
                stroke="#E2D6FF"
                strokeDasharray="4 4"
              />
              <text x={425} y={28} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#6540D7">
                Function Scope Steps
              </text>
            </g>
          )}

          {/* Render Edges First */}
          {layout.edges.map((edge, idx) => {
            const src = layout.posById.get(edge.from);
            const dst = layout.posById.get(edge.to);
            if (!src || !dst) return null;

            const isEdgeActive =
              edge.from === activeNodeId &&
              ((activeBranch === 'yes' && edge.kind === 'yes') ||
                (activeBranch === 'no' && edge.kind === 'no') ||
                (activeBranch === 'loop' && edge.kind === 'loop_back') ||
                (!activeBranch && edge.kind === 'next'));

            const stroke =
              edge.kind === 'yes'
                ? '#10B981'
                : edge.kind === 'no'
                  ? '#EC4899'
                  : edge.kind === 'loop_back'
                    ? '#7D5CF0'
                    : isEdgeActive
                      ? '#6540D7'
                      : '#94A3B8';

            const markerEnd =
              edge.kind === 'yes'
                ? 'url(#arrow-yes)'
                : edge.kind === 'no'
                  ? 'url(#arrow-no)'
                  : edge.kind === 'loop_back'
                    ? 'url(#arrow-loop)'
                    : 'url(#arrow-default)';

            let d = '';
            let labelX = (src.x + dst.x) / 2;
            let labelY = (src.y + dst.y) / 2;

            if (edge.kind === 'loop_back') {
              const leftX = Math.max(18, Math.min(src.x, dst.x) - 115);
              d = `M ${src.x - src.w / 2} ${src.y} L ${leftX} ${src.y} L ${leftX} ${dst.y} L ${dst.x - dst.w / 2 - 4} ${dst.y}`;
              labelX = leftX + 26;
              labelY = (src.y + dst.y) / 2;
            } else if (edge.kind === 'no' && dst.y > src.y + src.h) {
              const rightX = Math.min(layout.width - 28, Math.max(src.x + src.w / 2 + 32, dst.x + dst.w / 2 + 26));
              d = `M ${src.x + src.w / 2} ${src.y} L ${rightX} ${src.y} L ${rightX} ${dst.y} L ${dst.x + dst.w / 2 + 4} ${dst.y}`;
              labelX = src.x + src.w / 2 + 24;
              labelY = src.y - 8;
            } else {
              const startX = src.x;
              const startY = src.y + src.h / 2;
              const endX = dst.x;
              const endY = dst.y - dst.h / 2 - 3;
              if (Math.abs(startX - endX) < 4) {
                d = `M ${startX} ${startY} L ${endX} ${endY}`;
              } else {
                const midY = (startY + endY) / 2;
                d = `M ${startX} ${startY} L ${startX} ${midY} L ${endX} ${midY} L ${endX} ${endY}`;
              }
              labelY = (startY + endY) / 2 - 4;
            }

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isEdgeActive ? 2.8 : 1.9}
                  strokeDasharray={isEdgeActive && edge.kind === 'loop_back' ? '6 4' : undefined}
                  markerEnd={markerEnd}
                  className={isEdgeActive ? 'transition-all duration-200' : 'opacity-85'}
                />
                {edge.label && (
                  <g>
                    <rect
                      x={labelX - 24}
                      y={labelY - 10}
                      width={48}
                      height={16}
                      rx={8}
                      fill={edge.kind === 'yes' ? '#E2F6EA' : edge.kind === 'no' ? '#FCE7F3' : '#EDE5FF'}
                      stroke={stroke}
                      strokeWidth={0.8}
                    />
                    <text
                      x={labelX}
                      y={labelY + 1.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={edge.kind === 'yes' ? '#047857' : edge.kind === 'no' ? '#BE185D' : '#5E3AC4'}
                    >
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Render Nodes */}
          {layout.positioned.map(({ node, x, y, w, h }) => {
            const isActive = node.id === activeNodeId;
            const isVisited = visitedNodeIds.has(node.id);

            const fill =
              node.kind === 'start' || node.kind === 'end'
                ? '#DCFCE7'
                : node.kind === 'decision'
                  ? '#EDE5FF'
                  : node.kind === 'output' || node.kind === 'input'
                    ? '#E0F2FE'
                    : node.kind === 'function'
                      ? '#F3E8FF'
                      : '#F5F0FF';

            const stroke = isActive
              ? hasError
                ? '#E11D48'
                : '#6540D7'
              : node.kind === 'start' || node.kind === 'end'
                ? '#22C55E'
                : node.kind === 'output' || node.kind === 'input'
                  ? '#38BDF8'
                  : isVisited
                    ? '#8B65F8'
                    : '#C4B5FD';

            const strokeW = isActive ? 2.8 : 1.6;
            const halfW = w / 2;
            const halfH = h / 2;

            return (
              <g
                key={node.id}
                onClick={() => onSelectLine?.(node.line)}
                className="cursor-pointer"
                filter={isActive ? 'url(#active-glow)' : undefined}
              >
                {node.kind === 'decision' ? (
                  <polygon
                    points={`${x},${y - halfH} ${x + halfW},${y} ${x},${y + halfH} ${x - halfW},${y}`}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeW}
                  />
                ) : (
                  <rect
                    x={x - halfW}
                    y={y - halfH}
                    width={w}
                    height={h}
                    rx={node.kind === 'start' || node.kind === 'end' ? 18 : 11}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeW}
                  />
                )}

                {isActive && (
                  <circle cx={x + halfW - 6} cy={y - halfH + 6} r={5} fill={hasError ? '#E11D48' : '#6540D7'} className="animate-ping" />
                )}

                <text
                  x={x}
                  y={y + 3.5}
                  textAnchor="middle"
                  fontSize={node.kind === 'decision' ? '10.5' : '11.5'}
                  fontWeight={isActive ? '800' : '700'}
                  fontFamily={node.kind === 'start' || node.kind === 'end' ? 'inherit' : 'ui-monospace, monospace'}
                  fill="#171936"
                >
                  {node.label.length > 26 ? `${node.label.slice(0, 24)}…` : node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
