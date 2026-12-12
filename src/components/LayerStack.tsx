import { Layers } from 'lucide-react';
import type { PlaneId } from '../graph/schema.ts';
import { getLayerStackSummary } from '../graph/compaction.ts';

interface LayerStackProps {
  activePlane: PlaneId;
  anchorId: string | null;
  onSelectPlane: (plane: PlaneId) => void;
}

export function LayerStack({ activePlane, anchorId, onSelectPlane }: LayerStackProps) {
  const entries = getLayerStackSummary(anchorId);
  const hasAnchor = Boolean(anchorId);

  return (
    <nav className="atlas-layer-stack" aria-label="Map layers">
      <div className="layer-stack-header">
        <span className="layer-stack-title">
          <Layers size={12} aria-hidden="true" />
          <span>MAP LAYERS</span>
        </span>
        <span className="layer-stack-mode">{hasAnchor ? 'LIVE COUNTS' : '3 PLANES'}</span>
      </div>

      <div className="layer-stack-list">
        {entries.map((entry) => {
          const isActive = activePlane === entry.plane;
          const badgeClass = entry.isAnchorPlane
            ? 'layer-badge is-anchor'
            : entry.linkedCount === 0
              ? 'layer-badge is-zero'
              : 'layer-badge is-linked';

          return (
            <button
              key={entry.plane}
              type="button"
              className={`layer-row plane-${entry.plane} ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onSelectPlane(entry.plane)}
            >
              <span className="layer-index">{entry.index}</span>
              <span className="layer-copy">
                <span className="layer-label">{entry.label}</span>
                <span className="layer-subtitle">{entry.statusSummary}</span>
              </span>
              {entry.badgeText ? (
                <span className={badgeClass}>{entry.badgeText}</span>
              ) : (
                <span className="layer-count">{entry.totalCount}</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
