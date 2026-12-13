import { Minus, Plus } from 'lucide-react';
import type { PlaneId } from '../graph/schema.ts';

interface ZoomLegendBarProps {
  plane: PlaneId;
  scale: number;
  minScale: number;
  maxScale: number;
  compact?: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFit: () => void;
}

export function ZoomLegendBar({
  plane,
  scale,
  minScale,
  maxScale,
  compact = false,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFit,
}: ZoomLegendBarProps) {
  const zoomPct = Math.round(scale * 100);
  const atMinScale = scale <= minScale + 0.001;
  const atMaxScale = scale >= maxScale - 0.001;

  return (
    <div className={`atlas-bottom-right ${compact ? 'is-compact' : ''}`}>
      {!compact && (
        <div className="atlas-legend-pill" role="note" aria-label="Plane legend">
          {plane === 'foundations' && (
            <>
              <span className="legend-item">
                <span className="legend-dot dot-solved" aria-hidden="true" />
                Solved
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-transitional" aria-hidden="true" />
                Transitional
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-unsolved" aria-hidden="true" />
                Unsolved
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-hype" aria-hidden="true" />
                Hype
              </span>
            </>
          )}

          {plane === 'problems' && (
            <>
              <span className="legend-item">
                <span className="legend-dot dot-unsolved" aria-hidden="true" />
                Unsolved
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-transitional" aria-hidden="true" />
                Active Frontier
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-hype" aria-hidden="true" />
                Hype
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-solved" aria-hidden="true" />
                Solved
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-whitespace" aria-hidden="true" />
                dashed = 0 tools
              </span>
            </>
          )}

          {plane === 'ecosystem' && (
            <>
              <span className="legend-item">
                <span className="legend-line line-integrates" aria-hidden="true" />
                Integrates with
              </span>
              <span className="legend-item">
                <span className="legend-line line-competes" aria-hidden="true" />
                Competes with
              </span>
            </>
          )}
        </div>
      )}

      <div className="atlas-zoom-bar" role="group" aria-label="Canvas zoom controls">
        <button
          type="button"
          className="zoom-btn"
          aria-label="Zoom out"
          title="Zoom out"
          aria-disabled={atMinScale}
          onClick={() => {
            if (!atMinScale) onZoomOut();
          }}
        >
          <Minus size={14} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="zoom-btn zoom-pct-btn"
          aria-label={`Zoom ${zoomPct}%, reset to 100%`}
          title="Reset zoom to 100%"
          onClick={onResetZoom}
        >
          {zoomPct}%
        </button>

        <button
          type="button"
          className="zoom-btn"
          aria-label="Zoom in"
          title="Zoom in"
          aria-disabled={atMaxScale}
          onClick={() => {
            if (!atMaxScale) onZoomIn();
          }}
        >
          <Plus size={14} aria-hidden="true" />
        </button>

        <span className="zoom-divider" aria-hidden="true" />

        <button
          type="button"
          className="zoom-btn"
          aria-label="Fit plane to screen"
          title="Fit plane to screen"
          onClick={onFit}
        >
          Fit
        </button>
      </div>
    </div>
  );
}
