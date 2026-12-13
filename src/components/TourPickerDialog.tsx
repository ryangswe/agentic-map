import { useEffect, useId, useRef } from 'react';
import { ArrowRight, Clock, Compass, Layers, X } from 'lucide-react';
import { ALL_TOURS } from '../data/index.ts';

interface TourPickerDialogProps {
  open: boolean;
  activeTourId: string | null;
  onClose: () => void;
  onSelectTour: (tourId: string) => void;
}

export function TourPickerDialog({
  open,
  activeTourId,
  onClose,
  onSelectTour,
}: TourPickerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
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
      className="atlas-dialog tour-picker-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
    >
      <div className="dialog-head">
        <div className="tour-picker-heading">
          <span className="tour-picker-icon" aria-hidden="true">
            <Compass size={16} />
          </span>
          <div>
            <h1 id={titleId}>Guided Tours</h1>
            <p className="tour-picker-sub">
              Curated cross-plane walkthroughs for learning, demos, and YouTube breakdowns.
            </p>
          </div>
        </div>

        <form method="dialog">
          <button type="submit" className="icon-btn" aria-label="Close guided tours">
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      </div>

      <div className="tour-picker-list">
        {ALL_TOURS.map((tour, index) => {
          const isActive = tour.id === activeTourId;
          return (
            <button
              key={tour.id}
              type="button"
              className={`tour-picker-card ${isActive ? 'is-active' : ''}`}
              autoFocus={index === 0}
              onClick={() => {
                onSelectTour(tour.id);
              }}
            >
              <div className="tour-picker-card-top">
                <span className="tour-picker-card-title">{tour.title}</span>
                {isActive && <span className="tour-active-pill">Active</span>}
              </div>

              <p className="tour-picker-card-desc">{tour.subtitle}</p>

              <div className="tour-picker-card-meta">
                <span className="tour-meta-chip">
                  <Layers size={12} aria-hidden="true" />
                  {tour.steps.length} steps
                </span>
                <span className="tour-meta-chip">
                  <Clock size={12} aria-hidden="true" />~{tour.estimatedMinutes} min
                </span>
                <span className="tour-meta-chip tour-audience-chip">{tour.audience}</span>
                <span className="tour-picker-go" aria-hidden="true">
                  Start <ArrowRight size={13} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="tour-picker-foot">
        <div className="command-palette-hints">
          <span>
            <kbd>←</kbd> <kbd>→</kbd> step
          </span>
          <span>
            <kbd>P</kbd> presenter mode
          </span>
          <span>
            <kbd>Esc</kbd> exit
          </span>
        </div>
        <span>Share any step via URL</span>
      </div>
    </dialog>
  );
}
