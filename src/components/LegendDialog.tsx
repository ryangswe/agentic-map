import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface LegendDialogProps {
  open: boolean;
  onClose: () => void;
}

export function LegendDialog({ open, onClose }: LegendDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="atlas-dialog"
      aria-labelledby="atlas-legend-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
    >
      <div className="dialog-head">
        <h1 id="atlas-legend-title">How this map is modeled</h1>
        <form method="dialog">
          <button type="submit" className="icon-btn" aria-label="Close guide">
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      </div>

      <div className="dialog-body">
        <p>
          Instead of cramming concepts, failure modes, and startups onto one tangled 2D chart—or
          forcing a fake 1-to-1 hierarchy—this atlas stores a{' '}
          <strong>typed property graph</strong> and projects it through four focused views.
        </p>

        <div>
          <h2>Three node kinds (different decay rates)</h2>
          <ul className="manual-list">
            <li>
              <span className="kind-badge kind-concept">◆ Concept</span> — Durable primitives
              (context budgeting, sandboxing, behavioral receipts). Slow-moving mental models.
            </li>
            <li>
              <span className="kind-badge kind-problem">▲ Problem</span> — Concrete fault lines,
              whether technical, UX, or economic (e.g., walled gardens blocking shopping agents).
            </li>
            <li>
              <span className="kind-badge kind-entity">● Entity</span> — Real tools, protocols, and
              companies. Fast-moving, stamped with a <code>lastReviewed</code> date and market
              reality.
            </li>
          </ul>
        </div>

        <div>
          <h2>Sparse, honest edges</h2>
          <p>
            Connections are never forced. A company like <strong>Superlogical (Rex)</strong> or{' '}
            <strong>Cognition</strong> can connect to multiple concepts and problems at once—and an
            edge can explicitly mark when a tool <strong>exposes / worsens</strong> a problem even
            while solving another. An unsolved problem with <strong>0 targeting entities</strong>{' '}
            signals genuine whitespace.
          </p>
        </div>

        <div>
          <h2>Keyboard shortcuts</h2>
          <ul className="manual-list">
            <li>
              Press <kbd>/</kbd> to focus search across all concepts, problems, and entities.
            </li>
            <li>
              Use <kbd>←</kbd> / <kbd>→</kbd> on the view tabs to switch projections.
            </li>
            <li>
              Click any node to open its field manual, then jump to its live{' '}
              <strong>Neighborhood</strong> constellation.
            </li>
          </ul>
        </div>
      </div>

      <div className="dialog-foot">
        <form method="dialog">
          <button type="submit" className="primary-action-btn" autoFocus>
            Got it
          </button>
        </form>
      </div>
    </dialog>
  );
}
