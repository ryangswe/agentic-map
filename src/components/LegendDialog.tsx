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
        <h1 id="atlas-legend-title">How this spatial atlas works</h1>
        <form method="dialog">
          <button type="submit" className="icon-btn" aria-label="Close guide">
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      </div>

      <div className="dialog-body">
        <p>
          Instead of cramming concepts, failure modes, and tools onto one tangled global graph—or
          forcing a fake 1-to-1 hierarchy—this atlas stores a{' '}
          <strong>typed property graph</strong> and projects it across{' '}
          <strong>three spatial planes</strong>.
        </p>

        <div>
          <h2>Three spatial planes (different decay rates)</h2>
          <ul className="manual-list">
            <li>
              <span className="kind-badge kind-concept">◆ 01 · Foundations</span> — Durable
              architectural primitives arranged across five strata (context budgeting, sandboxes,
              behavioral receipts).
            </li>
            <li>
              <span className="kind-badge kind-problem">▲ 02 · Problems</span> — Concrete fault
              lines grouped by root axis (technical bottlenecks, human UX friction, economic
              incentives, and hype).
            </li>
            <li>
              <span className="kind-badge kind-entity">● 03 · Ecosystem</span> — Real tools,
              protocols, and companies stamped with market reality and a{' '}
              <code>lastReviewed</code> date.
            </li>
          </ul>
        </div>

        <div>
          <h2>Anchor-compacted cross-plane navigation</h2>
          <p>
            Click any node to <strong>anchor</strong> the map around it. Within the same plane,
            direct neighbors light up (or compact via <strong>Compact to connected</strong>).
            Switching planes in <strong>MAP LAYERS</strong> filters that plane down to only the
            connected subset while preserving its spatial group containers—so unrelated groups
            collapse cleanly instead of vanishing into a hairball.
          </p>
        </div>

        <div>
          <h2>Sparse honesty &amp; organic whitespace</h2>
          <p>
            Edges are never forced. Unsolved problems with a{' '}
            <span className="node-whitespace-tag">0 tools</span> dashed coral border indicate
            genuine whitespace with zero targeting entities. Edges explicitly distinguish{' '}
            <strong>targets / mitigates</strong> from <strong>exposes / worsens</strong>—for
            instance, coding agents can advance execution while compounding review bottlenecks.
          </p>
        </div>

        <div>
          <h2>Canvas &amp; keyboard shortcuts</h2>
          <ul className="manual-list">
            <li>
              Press <kbd>⌘K</kbd> or <kbd>/</kbd> to search nodes, whitespace gaps, and guided
              tours across all three planes.
            </li>
            <li>
              Launch a <strong>Guided Tour</strong> from the top bar, step with <kbd>←</kbd>{' '}
              <kbd>→</kbd> or click any step bar, and press <kbd>P</kbd> anytime for clean 16:9
              Presenter Mode.
            </li>
            <li>
              Switch planes with <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>, fit the view with{' '}
              <kbd>F</kbd>, and zoom with <kbd>+</kbd> <kbd>-</kbd> <kbd>0</kbd> (including inside
              Presenter Mode).
            </li>
            <li>
              Click any group header on the canvas to collapse or expand it; zoom below{' '}
              <kbd>55%</kbd> for high-legibility Overview mode.
            </li>
            <li>
              Press <kbd>Esc</kbd> to exit Presenter Mode, close a tour or inspector, or clear an
              active anchor scope.
            </li>
            <li>
              Drag to pan, scroll or pinch to zoom around the cursor, and click{' '}
              <kbd>Fit</kbd> in the bottom-right bar to recenter the plane beside the Field Manual.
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
