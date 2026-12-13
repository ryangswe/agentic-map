import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Link2,
  Presentation,
  X,
} from 'lucide-react';
import { PLANES } from '../graph/schema.ts';
import type { Tour, TourStep } from '../graph/tourSchema.ts';

interface TourRailProps {
  tour: Tour;
  step: TourStep;
  stepIndex: number;
  presenterMode: boolean;
  inspectorOpen: boolean;
  canInspectStep: boolean;
  onPrev: () => void;
  onNext: () => void;
  onJumpToStep: (index: number) => void;
  onExit: () => void;
  onOpenPicker: () => void;
  onTogglePresenter: () => void;
  onToggleInspect: () => void;
}

const PLANE_BY_ID = new Map(PLANES.map((p) => [p.id, p]));

export function TourRail({
  tour,
  step,
  stepIndex,
  presenterMode,
  inspectorOpen,
  canInspectStep,
  onPrev,
  onNext,
  onJumpToStep,
  onExit,
  onOpenPicker,
  onTogglePresenter,
  onToggleInspect,
}: TourRailProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopied(false);
  }, [tour.id, stepIndex]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const totalSteps = tour.steps.length;
  const isFirst = stepIndex <= 0;
  const isLast = stepIndex >= totalSteps - 1;
  const planeMeta = PLANE_BY_ID.get(step.plane);

  async function handleCopyLink() {
    try {
      const url = window.location.href;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          copyTimerRef.current = null;
        }, 1800);
      }
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  }

  return (
    <aside
      className={`atlas-tour-rail ${presenterMode ? 'is-presenter' : ''}`}
      aria-label={`Guided tour: ${tour.title}`}
    >
      <nav className="tour-rail-steps" aria-label="Tour steps">
        <ol className="tour-rail-step-list" role="list">
          {tour.steps.map((tourStep, idx) => {
            const isCurrent = idx === stepIndex;
            const isVisited = idx < stepIndex;
            return (
              <li key={tourStep.id} className="tour-rail-step-item">
                <button
                  type="button"
                  className={`tour-rail-step-pip ${isCurrent ? 'is-current' : ''} ${isVisited ? 'is-visited' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Step ${idx + 1} of ${totalSteps}: ${tourStep.headline}`}
                  title={`${idx + 1}. ${tourStep.headline}`}
                  onClick={() => onJumpToStep(idx)}
                >
                  <span className="tour-rail-step-bar" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="tour-rail-top">
        <div className="tour-rail-meta">
          <button
            type="button"
            className="tour-rail-title-btn"
            onClick={onOpenPicker}
            title="Switch guided tour"
          >
            <Compass size={13} aria-hidden="true" />
            <span>{tour.title}</span>
          </button>

          {planeMeta && (
            <span className={`kind-badge kind-${planeMeta.nodeKind}`}>
              {planeMeta.index} · {planeMeta.label}
            </span>
          )}

          <span className="tour-rail-counter">
            {stepIndex + 1} / {totalSteps}
          </span>
        </div>

        <div className="tour-rail-tools">
          <button
            type="button"
            className="icon-btn tour-tool-btn"
            aria-label={copied ? 'Step link copied' : 'Copy link to this tour step'}
            title={copied ? 'Copied!' : 'Copy step link'}
            onClick={handleCopyLink}
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className={`icon-btn tour-tool-btn ${presenterMode ? 'is-active' : ''}`}
            aria-pressed={presenterMode}
            aria-label={presenterMode ? 'Exit Presenter Mode' : 'Enter Presenter Mode (P)'}
            title={presenterMode ? 'Exit Presenter Mode (P)' : 'Presenter Mode (P)'}
            onClick={onTogglePresenter}
          >
            <Presentation size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="icon-btn tour-tool-btn"
            aria-label="Exit guided tour"
            title="Exit tour (Esc)"
            onClick={onExit}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="tour-rail-body" aria-live="polite" aria-atomic="true">
        <h2 className="tour-rail-headline">{step.headline}</h2>
        <p className="tour-rail-narration">{step.narration}</p>
      </div>

      <div className="tour-rail-foot">
        <div className="tour-rail-nav">
          <button
            type="button"
            className="tour-nav-btn"
            disabled={isFirst}
            onClick={onPrev}
            aria-label="Previous step"
          >
            <ChevronLeft size={14} aria-hidden="true" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            className="tour-nav-btn is-primary"
            onClick={isLast ? onExit : onNext}
            aria-label={isLast ? 'Finish guided tour' : 'Next step'}
          >
            <span>{isLast ? 'Finish' : 'Next'}</span>
            {!isLast && <ChevronRight size={14} aria-hidden="true" />}
          </button>
        </div>

        <div className="tour-rail-right-actions">
          {canInspectStep && (
            <button
              type="button"
              className={`tour-inspect-btn ${inspectorOpen ? 'is-active' : ''}`}
              aria-pressed={inspectorOpen}
              onClick={onToggleInspect}
            >
              <BookOpen size={13} aria-hidden="true" />
              <span>{inspectorOpen ? 'Hide details' : 'Inspect details'}</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
