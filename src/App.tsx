import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Presentation } from 'lucide-react';
import { NODE_KIND_TO_PLANE, PLANES } from './graph/schema.ts';
import type { DomainId, PlaneId } from './graph/schema.ts';
import type { TourStep } from './graph/tourSchema.ts';
import { getNodeById, getTourById, getWhitespaceProblems } from './graph/queries.ts';
import { getAnchorRelationsForNode, projectPlane } from './graph/compaction.ts';
import type { PlaneGroupId } from './graph/compaction.ts';
import { parseAtlasUrl, serializeAtlasUrl } from './graph/urlState.ts';
import { TopBar } from './components/TopBar.tsx';
import { LayerStack } from './components/LayerStack.tsx';
import { ScopePill } from './components/ScopePill.tsx';
import { ZoomLegendBar } from './components/ZoomLegendBar.tsx';
import { MAX_SCALE, MIN_SCALE, SpatialCanvas } from './components/SpatialCanvas.tsx';
import type { SpatialCanvasHandle } from './components/SpatialCanvas.tsx';
import { NodeInspector } from './components/NodeInspector.tsx';
import { CommandPalette } from './components/CommandPalette.tsx';
import { LegendDialog } from './components/LegendDialog.tsx';
import { TourPickerDialog } from './components/TourPickerDialog.tsx';
import { TourRail } from './components/TourRail.tsx';

const PLANE_BY_ID = new Map(PLANES.map((p) => [p.id, p]));

type CollapsedByPlane = Record<PlaneId, Set<PlaneGroupId>>;

function createEmptyCollapsedByPlane(): CollapsedByPlane {
  return {
    foundations: new Set<PlaneGroupId>(),
    problems: new Set<PlaneGroupId>(),
    ecosystem: new Set<PlaneGroupId>(),
  };
}

function getInitialStepState(parsed: ReturnType<typeof parseAtlasUrl>) {
  const tour = getTourById(parsed.tourId);
  const step = tour?.steps[parsed.tourStep];
  if (!tour || !step) {
    return {
      plane: parsed.plane,
      anchorId: parsed.anchorId,
      inspectedId: parsed.inspectedId,
      domain: parsed.domain,
      beyondVibeOnly: parsed.beyondVibeOnly,
      whitespaceOnly: parsed.whitespaceOnly,
      compactSamePlane: parsed.compactSamePlane,
      tourId: null as string | null,
      tourStep: 0,
    };
  }

  return {
    plane: step.plane,
    anchorId: step.anchorId ?? null,
    inspectedId: step.showInspector ? (step.inspectedId ?? step.anchorId ?? null) : null,
    domain: step.domain ?? 'all',
    beyondVibeOnly: Boolean(step.beyondVibeOnly),
    whitespaceOnly: Boolean(step.whitespaceOnly),
    compactSamePlane: Boolean(step.compactSamePlane && step.anchorId),
    tourId: tour.id,
    tourStep: parsed.tourStep,
  };
}

export function App() {
  const [initialState] = useState(() => getInitialStepState(parseAtlasUrl(window.location.search)));

  const [plane, setPlane] = useState<PlaneId>(initialState.plane);
  const [anchorId, setAnchorId] = useState<string | null>(initialState.anchorId);
  const [inspectedId, setInspectedId] = useState<string | null>(initialState.inspectedId);
  const [anchorHistory, setAnchorHistory] = useState<string[]>(
    initialState.anchorId ? [initialState.anchorId] : [],
  );
  const [domain, setDomain] = useState<DomainId | 'all'>(initialState.domain);
  const [beyondVibeOnly, setBeyondVibeOnly] = useState<boolean>(initialState.beyondVibeOnly);
  const [whitespaceOnly, setWhitespaceOnly] = useState<boolean>(initialState.whitespaceOnly);
  const [compactSamePlane, setCompactSamePlane] = useState<boolean>(initialState.compactSamePlane);

  const [tourId, setTourId] = useState<string | null>(initialState.tourId);
  const [tourStep, setTourStep] = useState<number>(initialState.tourStep);
  const [presenterMode, setPresenterMode] = useState<boolean>(false);
  const [collapsedByPlane, setCollapsedByPlane] = useState<CollapsedByPlane>(
    createEmptyCollapsedByPlane,
  );

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [tourPickerOpen, setTourPickerOpen] = useState(false);
  const [canvasScale, setCanvasScale] = useState(1);

  const canvasRef = useRef<SpatialCanvasHandle>(null);

  const whitespaceCount = useMemo(() => getWhitespaceProblems().length, []);
  const activeTour = getTourById(tourId) ?? null;
  const activeTourStep: TourStep | null = activeTour?.steps[tourStep] ?? null;
  const tourActive = activeTour !== null && activeTourStep !== null;

  const anchorNode = getNodeById(anchorId) ?? null;
  const inspectedNode = getNodeById(inspectedId) ?? null;
  const inspectorOpen = inspectedNode !== null;

  const manuallyCollapsedGroups = collapsedByPlane[plane];

  const projection = useMemo(
    () => projectPlane(plane, anchorId, compactSamePlane, manuallyCollapsedGroups),
    [anchorId, compactSamePlane, manuallyCollapsedGroups, plane],
  );

  const tourHighlightIds = useMemo(() => {
    if (!activeTourStep?.highlightIds || activeTourStep.highlightIds.length === 0) {
      return undefined;
    }
    return new Set(activeTourStep.highlightIds);
  }, [activeTourStep]);

  const stepInspectTargetId = useMemo(() => {
    if (!activeTourStep) return null;
    return (
      activeTourStep.inspectedId ??
      activeTourStep.anchorId ??
      activeTourStep.highlightIds?.[0] ??
      null
    );
  }, [activeTourStep]);

  const anchorRelations = useMemo(() => {
    if (!anchorNode || !inspectedNode || anchorNode.id === inspectedNode.id) return [];
    return getAnchorRelationsForNode(inspectedNode.id, anchorNode.id);
  }, [anchorNode, inspectedNode]);

  const applyTourStep = useCallback((nextTourId: string, nextStepIndex: number) => {
    const tour = getTourById(nextTourId);
    if (!tour || tour.steps.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(nextStepIndex, tour.steps.length - 1));
    const step = tour.steps[clampedIdx];

    setTourId(tour.id);
    setTourStep(clampedIdx);
    setPlane(step.plane);
    setAnchorId(step.anchorId ?? null);
    setInspectedId(step.showInspector ? (step.inspectedId ?? step.anchorId ?? null) : null);
    setAnchorHistory(step.anchorId ? [step.anchorId] : []);
    setDomain(step.domain ?? 'all');
    setBeyondVibeOnly(Boolean(step.beyondVibeOnly));
    setWhitespaceOnly(Boolean(step.whitespaceOnly));
    setCompactSamePlane(Boolean(step.compactSamePlane && step.anchorId));

    // Ensure manual collapses never hide tour step nodes on the target plane
    setCollapsedByPlane((prev) =>
      prev[step.plane].size === 0 ? prev : { ...prev, [step.plane]: new Set<PlaneGroupId>() },
    );
  }, []);

  const handleExitTour = useCallback(() => {
    setTourId(null);
    setTourStep(0);
    setPresenterMode(false);
    setWhitespaceOnly(false);
  }, []);

  // Sync URL query params and document.title
  useEffect(() => {
    const qs = serializeAtlasUrl({
      plane,
      anchorId,
      inspectedId,
      domain,
      beyondVibeOnly,
      whitespaceOnly,
      compactSamePlane,
      tourId,
      tourStep,
    });
    const nextUrl = `${window.location.pathname}${qs}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }

    const planeMeta = PLANE_BY_ID.get(plane);
    const planeTitle = planeMeta ? `${planeMeta.index} ${planeMeta.label}` : plane;
    if (activeTour && activeTourStep) {
      document.title = `Tour (${tourStep + 1}/${activeTour.steps.length}): ${activeTourStep.headline} | Agentic Computing Map`;
    } else if (inspectedNode) {
      document.title = `${inspectedNode.shortLabel} · ${planeTitle} | Agentic Computing Map`;
    } else if (anchorNode) {
      document.title = `Scoped: ${anchorNode.shortLabel} · ${planeTitle} | Agentic Computing Map`;
    } else {
      document.title = `${planeTitle} | Agentic Computing Map`;
    }
  }, [
    activeTour,
    activeTourStep,
    anchorId,
    anchorNode,
    beyondVibeOnly,
    compactSamePlane,
    domain,
    inspectedId,
    inspectedNode,
    plane,
    tourId,
    tourStep,
    whitespaceOnly,
  ]);

  // Support browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = getInitialStepState(parseAtlasUrl(window.location.search));
      setPlane(next.plane);
      setAnchorId(next.anchorId);
      setInspectedId(next.inspectedId);
      setAnchorHistory(next.anchorId ? [next.anchorId] : []);
      setDomain(next.domain);
      setBeyondVibeOnly(next.beyondVibeOnly);
      setWhitespaceOnly(next.whitespaceOnly);
      setCompactSamePlane(next.compactSamePlane);
      setTourId(next.tourId);
      setTourStep(next.tourStep);
      if (!next.tourId) {
        setPresenterMode(false);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleClearScope = useCallback(() => {
    setAnchorId(null);
    setInspectedId(null);
    setAnchorHistory([]);
    setCompactSamePlane(false);
  }, []);

  const handleToggleGroupCollapse = useCallback(
    (groupId: PlaneGroupId) => {
      setCollapsedByPlane((prev) => {
        const currentSet = prev[plane];
        const nextSet = new Set(currentSet);
        if (nextSet.has(groupId)) {
          nextSet.delete(groupId);
        } else {
          nextSet.add(groupId);
        }
        return { ...prev, [plane]: nextSet };
      });
    },
    [plane],
  );

  // Global keyboard shortcuts: ⌘K / Ctrl+K, /, Esc, ← / → (tour), P (presenter mode), F/+/-/0 (camera), 1/2/3 (planes)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const anyDialogOpen = paletteOpen || legendOpen || tourPickerOpen;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLegendOpen(false);
        setTourPickerOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !inInput && !anyDialogOpen) {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }

      if (!inInput && !anyDialogOpen && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const lowerKey = e.key.toLowerCase();

        if (lowerKey === 'p') {
          if (e.repeat) return;
          e.preventDefault();
          setPresenterMode((prev) => !prev);
          return;
        }

        if (lowerKey === 'f') {
          if (e.repeat) return;
          e.preventDefault();
          canvasRef.current?.fitToScreen({ animate: true });
          return;
        }

        if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          canvasRef.current?.zoomIn();
          return;
        }

        if (e.key === '-' || e.key === '_') {
          e.preventDefault();
          canvasRef.current?.zoomOut();
          return;
        }

        if (e.key === '0') {
          if (e.repeat) return;
          e.preventDefault();
          canvasRef.current?.resetZoom();
          return;
        }

        if (!tourActive) {
          if (e.key === '1') {
            if (e.repeat) return;
            e.preventDefault();
            setPlane('foundations');
            return;
          }
          if (e.key === '2') {
            if (e.repeat) return;
            e.preventDefault();
            setPlane('problems');
            return;
          }
          if (e.key === '3') {
            if (e.repeat) return;
            e.preventDefault();
            setPlane('ecosystem');
            return;
          }
        }

        if (tourActive) {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (tourStep < activeTour.steps.length - 1) {
              applyTourStep(activeTour.id, tourStep + 1);
            }
            return;
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (tourStep > 0) {
              applyTourStep(activeTour.id, tourStep - 1);
            }
            return;
          }
        }
      }

      if (e.key === 'Escape' && !anyDialogOpen && !e.defaultPrevented) {
        if (inspectedId && (tourActive || (anchorId && inspectedId !== anchorId))) {
          setInspectedId(null);
        } else if (presenterMode) {
          setPresenterMode(false);
        } else if (tourActive) {
          handleExitTour();
        } else if (anchorId !== null || inspectedId !== null) {
          handleClearScope();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTour,
    anchorId,
    applyTourStep,
    handleClearScope,
    handleExitTour,
    inspectedId,
    legendOpen,
    paletteOpen,
    presenterMode,
    tourActive,
    tourPickerOpen,
    tourStep,
  ]);

  const handleCanvasNodeClick = useCallback(
    (nodeId: string) => {
      if (tourActive) {
        // Clicking any node during a tour inspects it without destroying the active tour state
        setInspectedId(nodeId);
        return;
      }

      const isCrossPlaneCompacted =
        anchorNode !== null && NODE_KIND_TO_PLANE[anchorNode.kind] !== plane;

      if (isCrossPlaneCompacted) {
        setInspectedId(nodeId);
        return;
      }

      setAnchorId(nodeId);
      setInspectedId(nodeId);
      setAnchorHistory((prev) => (prev[prev.length - 1] === nodeId ? prev : [...prev, nodeId]));
    },
    [anchorNode, plane, tourActive],
  );

  const handleFocusAnchor = useCallback(
    (nodeId: string) => {
      const target = getNodeById(nodeId);
      if (!target) return;
      if (tourActive) {
        handleExitTour();
      }
      setAnchorId(nodeId);
      setInspectedId(nodeId);
      setPlane(NODE_KIND_TO_PLANE[target.kind]);
      setCompactSamePlane(false);
      setAnchorHistory((prev) => (prev[prev.length - 1] === nodeId ? prev : [...prev, nodeId]));
    },
    [handleExitTour, tourActive],
  );

  const handleAnchorBack = useCallback(() => {
    if (anchorHistory.length <= 1) return;
    const next = anchorHistory.slice(0, -1);
    const prevAnchorId = next[next.length - 1];
    const prevNode = getNodeById(prevAnchorId);
    setAnchorHistory(next);
    setAnchorId(prevAnchorId);
    setInspectedId(prevAnchorId);
    setCompactSamePlane(false);
    if (prevNode) {
      setPlane(NODE_KIND_TO_PLANE[prevNode.kind]);
    }
  }, [anchorHistory]);

  const handleJumpToNode = useCallback(
    (targetId: string, targetPlane: PlaneId) => {
      const target = getNodeById(targetId);
      if (!target) return;

      if (tourActive) {
        handleExitTour();
      }

      if (anchorId) {
        const isConnectedToAnchor =
          targetId === anchorId || getAnchorRelationsForNode(targetId, anchorId).length > 0;
        if (isConnectedToAnchor) {
          setPlane(targetPlane);
          setInspectedId(targetId);
          return;
        }
      }

      setPlane(targetPlane);
      setAnchorId(targetId);
      setInspectedId(targetId);
      setCompactSamePlane(false);
      setAnchorHistory((prev) => (prev[prev.length - 1] === targetId ? prev : [...prev, targetId]));
    },
    [anchorId, handleExitTour, tourActive],
  );

  const handlePaletteSelectNode = useCallback(
    (nodeId: string, targetPlane: PlaneId) => {
      if (tourActive) {
        handleExitTour();
      }
      setPlane(targetPlane);
      setAnchorId(nodeId);
      setInspectedId(nodeId);
      setCompactSamePlane(false);
      setAnchorHistory((prev) => (prev[prev.length - 1] === nodeId ? prev : [...prev, nodeId]));
      setPaletteOpen(false);
      window.requestAnimationFrame(() => {
        document.getElementById('main-content')?.focus();
      });
    },
    [handleExitTour, tourActive],
  );

  const handleStartTour = useCallback(
    (nextTourId: string) => {
      setPaletteOpen(false);
      setTourPickerOpen(false);
      setLegendOpen(false);
      applyTourStep(nextTourId, 0);
      window.requestAnimationFrame(() => {
        document.getElementById('main-content')?.focus();
      });
    },
    [applyTourStep],
  );

  const handleSelectPlane = useCallback(
    (nextPlane: PlaneId) => {
      if (tourActive) {
        handleExitTour();
      }
      setPlane(nextPlane);
    },
    [handleExitTour, tourActive],
  );

  const handleToggleInspectStep = useCallback(() => {
    if (!stepInspectTargetId) return;
    setInspectedId((prev) => (prev ? null : stepInspectTargetId));
  }, [stepInspectTargetId]);

  const viewportClasses = [
    'atlas-viewport',
    inspectorOpen ? 'has-inspector' : '',
    tourActive ? 'has-tour' : '',
    presenterMode ? 'presenter-mode' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={viewportClasses}>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to spatial map canvas
      </a>

      {presenterMode && (
        <button
          type="button"
          className="presenter-exit-pill"
          onClick={() => {
            setPresenterMode(false);
            window.requestAnimationFrame(() => {
              document.getElementById('main-content')?.focus();
            });
          }}
          title="Exit Presenter Mode (P or Esc)"
        >
          <Presentation size={13} aria-hidden="true" />
          <span>Presenter Mode · Press P or Esc to exit</span>
        </button>
      )}

      {!presenterMode && (
        <div className="atlas-top-stack">
          <TopBar
            plane={plane}
            domain={domain}
            onChangeDomain={setDomain}
            beyondVibeOnly={beyondVibeOnly}
            onToggleBeyondVibe={() => setBeyondVibeOnly((prev) => !prev)}
            whitespaceOnly={whitespaceOnly}
            whitespaceCount={whitespaceCount}
            onToggleWhitespace={() => {
              setWhitespaceOnly((prev) => {
                const next = !prev;
                if (next) {
                  setPlane('problems');
                }
                return next;
              });
            }}
            tourActive={tourActive}
            onOpenTours={() => {
              setPaletteOpen(false);
              setLegendOpen(false);
              setTourPickerOpen(true);
            }}
            onOpenSearch={() => {
              setLegendOpen(false);
              setTourPickerOpen(false);
              setPaletteOpen(true);
            }}
            onOpenLegend={() => {
              setPaletteOpen(false);
              setTourPickerOpen(false);
              setLegendOpen(true);
            }}
          />

          {anchorNode && (
            <ScopePill
              anchorNode={anchorNode}
              projection={projection}
              anchorHistory={anchorHistory}
              compactSamePlane={compactSamePlane}
              onToggleCompactSamePlane={() => setCompactSamePlane((prev) => !prev)}
              onBack={handleAnchorBack}
              onClear={handleClearScope}
            />
          )}
        </div>
      )}

      <SpatialCanvas
        ref={canvasRef}
        projection={projection}
        anchorNode={anchorNode}
        inspectedId={inspectedId}
        domainFilter={domain}
        beyondVibeOnly={beyondVibeOnly}
        whitespaceOnly={whitespaceOnly}
        compactSamePlane={compactSamePlane}
        inspectorOpen={inspectorOpen}
        tourActive={tourActive}
        presenterMode={presenterMode}
        tourHighlightIds={tourHighlightIds}
        onSelectNode={handleCanvasNodeClick}
        onClearScope={handleClearScope}
        onScaleChange={setCanvasScale}
        onToggleGroupCollapse={handleToggleGroupCollapse}
      />

      {!presenterMode && (
        <LayerStack
          activePlane={plane}
          anchorId={anchorId}
          onSelectPlane={handleSelectPlane}
        />
      )}

      {!presenterMode && (
        <ZoomLegendBar
          plane={plane}
          scale={canvasScale}
          minScale={MIN_SCALE}
          maxScale={MAX_SCALE}
          compact={tourActive}
          onZoomIn={() => canvasRef.current?.zoomIn()}
          onZoomOut={() => canvasRef.current?.zoomOut()}
          onResetZoom={() => canvasRef.current?.resetZoom()}
          onFit={() => canvasRef.current?.fitToScreen({ animate: true })}
        />
      )}

      {tourActive && activeTour && activeTourStep && (
        <TourRail
          tour={activeTour}
          step={activeTourStep}
          stepIndex={tourStep}
          presenterMode={presenterMode}
          inspectorOpen={inspectorOpen}
          canInspectStep={Boolean(stepInspectTargetId)}
          onPrev={() => applyTourStep(activeTour.id, tourStep - 1)}
          onNext={() => applyTourStep(activeTour.id, tourStep + 1)}
          onJumpToStep={(index) => applyTourStep(activeTour.id, index)}
          onExit={handleExitTour}
          onOpenPicker={() => {
            setPaletteOpen(false);
            setLegendOpen(false);
            setTourPickerOpen(true);
          }}
          onTogglePresenter={() => setPresenterMode((prev) => !prev)}
          onToggleInspect={handleToggleInspectStep}
        />
      )}

      {inspectedNode && (
        <NodeInspector
          node={inspectedNode}
          onSelectNode={handleCanvasNodeClick}
          onClose={() => setInspectedId(null)}
          anchorNode={anchorNode}
          anchorRelations={anchorRelations}
          onFocusAnchor={handleFocusAnchor}
          onJumpToNode={handleJumpToNode}
        />
      )}

      <TourPickerDialog
        open={tourPickerOpen}
        activeTourId={tourId}
        onClose={() => setTourPickerOpen(false)}
        onSelectTour={handleStartTour}
      />

      <LegendDialog open={legendOpen} onClose={() => setLegendOpen(false)} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectNode={handlePaletteSelectNode}
        onSelectTour={handleStartTour}
      />
    </div>
  );
}

export default App;
