import { ArrowLeft, Minimize2, X } from 'lucide-react';
import { NODE_KIND_TO_PLANE, PLANES } from '../graph/schema.ts';
import type { GraphNode } from '../graph/schema.ts';
import { getNodeById, getNodesForPlane } from '../graph/queries.ts';
import type { PlaneProjection } from '../graph/compaction.ts';

interface ScopePillProps {
  anchorNode: GraphNode;
  projection: PlaneProjection;
  anchorHistory: string[];
  compactSamePlane: boolean;
  onToggleCompactSamePlane: () => void;
  onBack: () => void;
  onClear: () => void;
}

const KIND_SYMBOL: Record<GraphNode['kind'], string> = {
  concept: '◆',
  problem: '▲',
  entity: '●',
};

const PLANE_LABEL_BY_ID = new Map(PLANES.map((p) => [p.id, p.label]));

export function ScopePill({
  anchorNode,
  projection,
  anchorHistory,
  compactSamePlane,
  onToggleCompactSamePlane,
  onBack,
  onClear,
}: ScopePillProps) {
  const anchorPlane = NODE_KIND_TO_PLANE[anchorNode.kind];
  const isAnchorOwnPlane = anchorPlane === projection.plane;
  const planeLabel = PLANE_LABEL_BY_ID.get(projection.plane) ?? projection.plane;
  const totalOnPlane = getNodesForPlane(projection.plane).length;
  const visibleCount = projection.visibleNodeIds.size;

  const canGoBack = anchorHistory.length > 1;
  const prevNode = canGoBack ? getNodeById(anchorHistory[anchorHistory.length - 2]) : undefined;

  const scopeMeta = isAnchorOwnPlane
    ? compactSamePlane
      ? `Anchor plane · ${visibleCount} of ${totalOnPlane}`
      : 'Anchor plane'
    : `Showing ${visibleCount} of ${totalOnPlane} ${planeLabel}`;

  return (
    <div className="atlas-scope-row">
      <div className="atlas-scope-pill" role="region" aria-label="Active anchor scope">
        <span className={`scope-pill-dot kind-${anchorNode.kind}`} aria-hidden="true" />
        <span className="scope-pill-title">
          Scoped to <span aria-hidden="true">{KIND_SYMBOL[anchorNode.kind]}</span>{' '}
          {anchorNode.shortLabel}
        </span>
        <span className="scope-pill-meta">· {scopeMeta}</span>

        {canGoBack && (
          <button
            type="button"
            className="scope-crumb-btn"
            onClick={onBack}
            title={prevNode ? `Back to ${prevNode.shortLabel}` : 'Back to previous anchor'}
          >
            <ArrowLeft size={12} aria-hidden="true" />
            <span>Back</span>
            {prevNode && <span className="scope-crumb-prev">· {prevNode.shortLabel}</span>}
          </button>
        )}

        {isAnchorOwnPlane && (
          <button
            type="button"
            className="scope-pill-btn"
            aria-pressed={compactSamePlane}
            onClick={onToggleCompactSamePlane}
          >
            <Minimize2 size={12} aria-hidden="true" />
            <span>Compact to connected</span>
          </button>
        )}

        <button
          type="button"
          className="scope-pill-btn scope-clear-btn"
          aria-label="Clear scope"
          onClick={onClear}
        >
          <X size={12} aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}
