import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, GitFork } from 'lucide-react';
import { EDGE_META } from '../graph/schema.ts';
import type { GraphNode } from '../graph/schema.ts';
import {
  getNodeById,
  getNodeRelations,
  getSecondHopNeighbors,
} from '../graph/queries.ts';
import type { DirectedRelation } from '../graph/queries.ts';

interface NeighborhoodViewProps {
  centerId: string;
  history: string[];
  onNavigateNode: (nodeId: string) => void;
  onGoBack: () => void;
}

const PRESET_IDS = [
  'superlogical-rex',
  'cognition-devin',
  'linear',
  'trusting-done',
  'prompt-injection-cascades',
  'mcp',
  'vantle',
  'walled-garden-blocking',
];

const KIND_SYMBOL: Record<GraphNode['kind'], string> = {
  concept: '◆ Concept',
  problem: '▲ Problem',
  entity: '● Entity',
};

interface PositionedNeighbor {
  rel: DirectedRelation;
  x: number;
  y: number;
  verb: string;
  tone: 'neutral' | 'positive' | 'danger' | 'accent';
}

function distributeVertical(count: number, minY: number, maxY: number): number[] {
  if (count === 0) return [];
  if (count === 1) return [(minY + maxY) / 2];
  const step = (maxY - minY) / (count - 1);
  return Array.from({ length: count }, (_, i) => minY + i * step);
}

function distributeHorizontal(count: number, minX: number, maxX: number): number[] {
  if (count === 0) return [];
  if (count === 1) return [(minX + maxX) / 2];
  const step = (maxX - minX) / (count - 1);
  return Array.from({ length: count }, (_, i) => minX + i * step);
}

export function NeighborhoodView({
  centerId,
  history,
  onNavigateNode,
  onGoBack,
}: NeighborhoodViewProps) {
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const [showSecondHop, setShowSecondHop] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(720);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const measured = Math.floor(el.clientWidth);
      if (measured > 0) setStageWidth(measured);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const centerNode = getNodeById(centerId) ?? getNodeById('superlogical-rex')!;
  const relations = useMemo(() => getNodeRelations(centerNode.id), [centerNode.id]);
  const secondHop = useMemo(
    () => (showSecondHop ? getSecondHopNeighbors(centerNode.id) : []),
    [centerNode.id, showSecondHop],
  );

  // Compute responsive, non-overlapping semantic zones that fit the visible stage width
  const layout = useMemo(() => {
    const concepts = relations.filter((r) => r.other.kind === 'concept');
    const entities = relations.filter((r) => r.other.kind === 'entity');
    const problems = relations.filter((r) => r.other.kind === 'problem');

    const topProblems = problems.filter((_, idx) => idx % 2 === 0);
    const bottomProblems = problems.filter((_, idx) => idx % 2 === 1);

    const maxSideCount = Math.max(concepts.length, entities.length, 3);
    const width = Math.max(580, Math.min(900, stageWidth - 2));
    const isCompact = width < 760;
    const nodeWidth = isCompact ? 164 : 188;
    const centerWidth = isCompact ? 186 : 216;
    const sideInset = Math.round(nodeWidth / 2) + 16;
    const topBottomInset = Math.max(sideInset + 56, Math.round(width * 0.28));

    const height = Math.max(540, maxSideCount * 124 + 140);
    const cx = width / 2;
    const cy = height / 2;

    const positioned: PositionedNeighbor[] = [];

    const makeItem = (rel: DirectedRelation, x: number, y: number): PositionedNeighbor => {
      const meta = EDGE_META[rel.edge.kind];
      return {
        rel,
        x,
        y,
        verb: rel.direction === 'outgoing' ? meta.label : meta.inverseLabel,
        tone: meta.tone,
      };
    };

    const conceptYs = distributeVertical(concepts.length, 130, height - 130);
    concepts.forEach((rel, i) => positioned.push(makeItem(rel, sideInset, conceptYs[i])));

    const entityYs = distributeVertical(entities.length, 130, height - 130);
    entities.forEach((rel, i) => positioned.push(makeItem(rel, width - sideInset, entityYs[i])));

    const topXs = distributeHorizontal(topProblems.length, topBottomInset, width - topBottomInset);
    topProblems.forEach((rel, i) => positioned.push(makeItem(rel, topXs[i], 76)));

    const bottomXs = distributeHorizontal(
      bottomProblems.length,
      topBottomInset,
      width - topBottomInset,
    );
    bottomProblems.forEach((rel, i) => positioned.push(makeItem(rel, bottomXs[i], height - 76)));

    return { width, height, cx, cy, nodeWidth, centerWidth, positioned };
  }, [relations, stageWidth]);

  const hoveredItem = layout.positioned.find((p) => p.rel.edge.id === hoveredEdgeId) ?? null;

  function strokeForTone(tone: PositionedNeighbor['tone']): string {
    switch (tone) {
      case 'danger':
        return 'var(--problem-accent)';
      case 'positive':
        return 'var(--entity-accent)';
      case 'accent':
        return 'var(--concept-accent)';
      default:
        return 'var(--border-strong)';
    }
  }

  return (
    <section aria-labelledby="neighborhood-view-heading">
      <div className="view-intro">
        <div>
          <h2 id="neighborhood-view-heading">
            Neighborhood Explorer — Local 1-Hop Constellation
          </h2>
          <p>
            Focus on any node to inspect its real many-to-many connections without a global hairball.
            Click any neighbor to walk the graph and recenter on it.
          </p>
        </div>
      </div>

      <div className="neighborhood-controls">
        <div className="preset-row">
          <span className="preset-label">Try focusing:</span>
          {PRESET_IDS.map((pid) => {
            const preset = getNodeById(pid);
            if (!preset) return null;
            return (
              <button
                key={pid}
                type="button"
                className={`preset-btn ${centerNode.id === pid ? 'is-active' : ''}`}
                onClick={() => onNavigateNode(pid)}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="filter-pill"
          aria-pressed={showSecondHop}
          onClick={() => setShowSecondHop((prev) => !prev)}
        >
          <GitFork size={13} aria-hidden="true" />
          <span>2-hop preview</span>
        </button>
      </div>

      {history.length > 1 && (
        <div className="breadcrumb-bar" aria-label="Traversal path">
          <button type="button" className="crumb-btn" onClick={onGoBack}>
            <ArrowLeft size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
            Back
          </button>
          <span>Path:</span>
          {history.slice(-5).map((id, idx, arr) => {
            const node = getNodeById(id);
            if (!node) return null;
            const isLast = idx === arr.length - 1;
            return (
              <span key={`${id}-${idx}`}>
                {isLast ? (
                  <strong>{node.shortLabel}</strong>
                ) : (
                  <>
                    <button
                      type="button"
                      className="crumb-btn"
                      onClick={() => onNavigateNode(id)}
                    >
                      {node.shortLabel}
                    </button>{' '}
                    →{' '}
                  </>
                )}
              </span>
            );
          })}
        </div>
      )}

      <div ref={stageRef} className="constellation-stage">
        <div
          className="constellation-canvas"
          style={{ inlineSize: `${layout.width}px`, blockSize: `${layout.height}px` }}
        >
          <span
            className="constellation-zone-label"
            style={{ insetInlineStart: '20px', insetBlockStart: '16px' }}
          >
            ◆ Concepts
          </span>
          <span
            className="constellation-zone-label"
            style={{ insetInlineStart: '50%', insetBlockStart: '14px', transform: 'translateX(-50%)' }}
          >
            ▲ Problems &amp; Fault Lines
          </span>
          <span
            className="constellation-zone-label"
            style={{ insetInlineEnd: '20px', insetBlockStart: '16px' }}
          >
            ● Entities &amp; Tools
          </span>

          <svg
            className="constellation-svg"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            aria-hidden="true"
          >
            {layout.positioned.map((item) => {
              const isHighlighted = hoveredEdgeId === item.rel.edge.id;
              const isDimmed = hoveredEdgeId !== null && !isHighlighted;
              const stroke = strokeForTone(item.tone);
              const dx = item.x - layout.cx;
              const dy = item.y - layout.cy;

              // Smooth curved path between center and neighbor
              const c1x = layout.cx + dx * 0.42;
              const c1y = layout.cy + dy * 0.12;
              const c2x = layout.cx + dx * 0.58;
              const c2y = layout.cy + dy * 0.88;
              const pathD = `M ${layout.cx} ${layout.cy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${item.x} ${item.y}`;
              const isDanger = item.rel.edge.kind === 'exposes' || item.rel.edge.kind === 'causes';

              return (
                <g key={`${item.rel.edge.id}-${item.rel.direction}`} opacity={isDimmed ? 0.2 : 1}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isHighlighted ? 3 : 2}
                    strokeDasharray={isDanger ? '6 4' : undefined}
                  />
                </g>
              );
            })}
          </svg>

          {/* Center Focal Node */}
          <button
            type="button"
            className={`graph-node-btn is-center node-kind-${centerNode.kind}`}
            style={{
              insetInlineStart: `${layout.cx}px`,
              insetBlockStart: `${layout.cy}px`,
              inlineSize: `${layout.centerWidth}px`,
            }}
            aria-current="location"
          >
            <span className="graph-node-meta">
              <span className={`kind-badge kind-${centerNode.kind}`}>
                {KIND_SYMBOL[centerNode.kind]}
              </span>
              <span>
                {relations.length} {relations.length === 1 ? 'link' : 'links'}
              </span>
            </span>
            <span className="graph-node-title">{centerNode.title}</span>
            <span className="graph-node-sub">Focused center node</span>
          </button>

          {/* 1-Hop Neighbor Nodes */}
          {layout.positioned.map((item) => {
            const { other, edge } = item.rel;
            return (
              <button
                key={`${edge.id}-${other.id}`}
                type="button"
                className={`graph-node-btn node-kind-${other.kind}`}
                style={{
                  insetInlineStart: `${item.x}px`,
                  insetBlockStart: `${item.y}px`,
                  inlineSize: `${layout.nodeWidth}px`,
                }}
                onClick={() => onNavigateNode(other.id)}
                onMouseEnter={() => setHoveredEdgeId(edge.id)}
                onMouseLeave={() => setHoveredEdgeId(null)}
                onFocus={() => setHoveredEdgeId(edge.id)}
                onBlur={() => setHoveredEdgeId(null)}
              >
                <span className="graph-node-meta">
                  <span className={`relation-verb tone-${item.tone}`}>{item.verb}</span>
                </span>
                <span className="graph-node-title">{other.shortLabel}</span>
                <span className="graph-node-sub">
                  <span style={{ color: `var(--${other.kind}-accent)` }}>
                    {KIND_SYMBOL[other.kind]}
                  </span>{' '}
                  · recenter →
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="edge-hover-note" aria-live="polite">
        {relations.length === 0 ? (
          <span>
            <strong>Intentional sparse graph:</strong> “{centerNode.title}” currently has 0 forced
            edges—for example, economic/incentive problems do not need fake links to technical
            foundations to be tracked here.
          </span>
        ) : hoveredItem ? (
          <span>
            <strong>{centerNode.shortLabel}</strong>{' '}
            <code>{hoveredItem.verb}</code>{' '}
            <strong>{hoveredItem.rel.other.title}</strong>
            {hoveredItem.rel.edge.note ? ` — ${hoveredItem.rel.edge.note}` : ''}
          </span>
        ) : (
          <span>
            Hover or focus any neighbor node to read the edge rationale. Click any neighbor to walk
            the graph.
          </span>
        )}
      </div>

      {showSecondHop && (
        <div className="second-hop-section">
          <h3>2-Hop Reachable Discoveries ({secondHop.length})</h3>
          {secondHop.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              No additional nodes reachable at distance 2.
            </p>
          ) : (
            <ul className="second-hop-list" role="list">
              {secondHop.map((item) => (
                <li key={item.node.id}>
                  <button
                    type="button"
                    className="hop2-btn"
                    onClick={() => onNavigateNode(item.node.id)}
                  >
                    <span style={{ color: `var(--${item.node.kind}-accent)` }}>
                      {item.node.kind === 'concept' ? '◆' : item.node.kind === 'problem' ? '▲' : '●'}
                    </span>
                    <span>{item.node.shortLabel}</span>
                    <span className="hop2-via">via {item.via.shortLabel}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
