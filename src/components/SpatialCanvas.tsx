import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { NODE_KIND_TO_PLANE, PLANES } from '../graph/schema.ts';
import type { DomainId, GraphNode } from '../graph/schema.ts';
import {
  getNodeCrossPlaneCounts,
  isZeroToolWhitespace,
  matchesFilters,
} from '../graph/queries.ts';
import type { PlaneGroupId, PlaneProjection } from '../graph/compaction.ts';
import {
  computeFitTransform,
  computeFocusTransform,
  layoutPlane,
} from '../graph/layout.ts';
import type { RoutedEdge, ViewportInsets, ViewportTransform } from '../graph/layout.ts';

export const MIN_SCALE = 0.25;
export const MAX_SCALE = 1.8;
export const LOD_OVERVIEW_THRESHOLD = 0.55;
const BASE_GRID_SIZE = 24;
const DRAG_THRESHOLD_PX = 5;
const CAMERA_ANIM_MS = 320;

export interface SpatialCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  fitToScreen: (options?: { animate?: boolean }) => void;
  focusNodes: (targetNodeIds: readonly string[], options?: { animate?: boolean }) => void;
}

interface SpatialCanvasProps {
  projection: PlaneProjection;
  anchorNode: GraphNode | null;
  inspectedId: string | null;
  domainFilter: DomainId | 'all';
  beyondVibeOnly: boolean;
  whitespaceOnly?: boolean;
  compactSamePlane: boolean;
  inspectorOpen: boolean;
  tourActive?: boolean;
  presenterMode?: boolean;
  tourHighlightIds?: ReadonlySet<string>;
  onSelectNode: (nodeId: string) => void;
  onClearScope: () => void;
  onScaleChange: (scale: number) => void;
  onToggleGroupCollapse?: (groupId: PlaneGroupId) => void;
}

type EdgeVisualTone = 'accent' | 'positive' | 'danger' | 'compete' | 'neutral';

const PLANE_BY_ID = new Map(PLANES.map((p) => [p.id, p]));

const KIND_SYMBOL: Record<GraphNode['kind'], string> = {
  concept: '◆',
  problem: '▲',
  entity: '●',
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function getEdgeVisualTone(edge: RoutedEdge): EdgeVisualTone {
  switch (edge.edge.kind) {
    case 'depends_on':
    case 'implements':
      return 'accent';
    case 'integrates_with':
    case 'targets':
      return 'positive';
    case 'causes':
    case 'exposes':
    case 'breaks_at':
      return 'danger';
    case 'competes_with':
      return 'compete';
    default:
      return edge.tone;
  }
}

function getNodeStatusClass(node: GraphNode): string {
  switch (node.kind) {
    case 'concept':
      return `status-${node.maturity}`;
    case 'problem':
      return `status-${node.status}`;
    case 'entity':
      return `status-${node.marketStatus}`;
  }
}

function getHudInsets(
  viewportWidth: number,
  viewportHeight: number,
  hasAnchor: boolean,
  inspectorOpen: boolean,
  tourActive: boolean,
  presenterMode: boolean,
): ViewportInsets {
  if (presenterMode) {
    return {
      top: 36,
      right: inspectorOpen && viewportWidth > 900 ? 424 : 32,
      bottom: tourActive ? 216 : 36,
      left: 32,
    };
  }

  if (viewportWidth <= 640) {
    return {
      top: hasAnchor ? 196 : 152,
      right: 16,
      bottom: inspectorOpen
        ? Math.round(viewportHeight * 0.62) + 16
        : tourActive
          ? 230
          : 176,
      left: 16,
    };
  }
  if (viewportWidth <= 900) {
    return {
      top: hasAnchor ? 160 : 116,
      right: 16,
      bottom: inspectorOpen
        ? Math.round(viewportHeight * 0.62) + 16
        : tourActive
          ? 220
          : 176,
      left: 16,
    };
  }
  return {
    top: hasAnchor ? 132 : 88,
    right: inspectorOpen ? 424 : 24,
    bottom: tourActive ? 214 : 112,
    left: 24,
  };
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  startedOnInteractive: boolean;
  moved: boolean;
}

export const SpatialCanvas = forwardRef<SpatialCanvasHandle, SpatialCanvasProps>(
  function SpatialCanvas(
    {
      projection,
      anchorNode,
      inspectedId,
      domainFilter,
      beyondVibeOnly,
      whitespaceOnly = false,
      compactSamePlane,
      inspectorOpen,
      tourActive = false,
      presenterMode = false,
      tourHighlightIds,
      onSelectNode,
      onClearScope,
      onScaleChange,
      onToggleGroupCollapse,
    },
    ref,
  ) {
    const stageRef = useRef<HTMLElement>(null);
    const dragRef = useRef<DragState | null>(null);
    const suppressNextClickRef = useRef(false);
    const hasInitializedFitRef = useRef(false);
    const lastFitKeyRef = useRef('');
    const animRafRef = useRef<number | null>(null);

    const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
      width: 0,
      height: 0,
    });
    const [transform, setTransform] = useState<ViewportTransform>({ x: 0, y: 0, scale: 1 });
    const transformRef = useRef<ViewportTransform>(transform);

    const [isPanning, setIsPanning] = useState(false);
    const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
    const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);

    const anchorId = anchorNode?.id ?? null;
    const layout = useMemo(() => layoutPlane(projection), [projection]);

    const cancelAnimation = useCallback(() => {
      if (animRafRef.current !== null) {
        window.cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }
    }, []);

    useEffect(() => () => cancelAnimation(), [cancelAnimation]);

    const applyTransform = useCallback(
      (next: ViewportTransform) => {
        transformRef.current = next;
        setTransform(next);
        onScaleChange(next.scale);
      },
      [onScaleChange],
    );

    const animateToTransform = useCallback(
      (target: ViewportTransform, animate = true) => {
        cancelAnimation();
        const start = transformRef.current;
        const delta =
          Math.abs(target.x - start.x) +
          Math.abs(target.y - start.y) +
          Math.abs(target.scale - start.scale) * 200;

        if (!animate || prefersReducedMotion() || delta < 0.5) {
          applyTransform(target);
          return;
        }

        const startTime = performance.now();
        const step = (now: number) => {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / CAMERA_ANIM_MS);
          const eased = 1 - Math.pow(1 - t, 3);

          applyTransform({
            x: start.x + (target.x - start.x) * eased,
            y: start.y + (target.y - start.y) * eased,
            scale: start.scale + (target.scale - start.scale) * eased,
          });

          if (t < 1) {
            animRafRef.current = window.requestAnimationFrame(step);
          } else {
            animRafRef.current = null;
          }
        };

        animRafRef.current = window.requestAnimationFrame(step);
      },
      [applyTransform, cancelAnimation],
    );

    const runFit = useCallback(
      (options?: { animate?: boolean }) => {
        if (stageSize.width <= 0 || stageSize.height <= 0) return;
        const insets = getHudInsets(
          stageSize.width,
          stageSize.height,
          Boolean(anchorId),
          inspectorOpen,
          tourActive,
          presenterMode,
        );
        const next = computeFitTransform(
          layout.contentBounds,
          stageSize.width,
          stageSize.height,
          insets,
        );
        animateToTransform(next, Boolean(options?.animate));
      },
      [
        anchorId,
        animateToTransform,
        inspectorOpen,
        layout.contentBounds,
        presenterMode,
        stageSize.height,
        stageSize.width,
        tourActive,
      ],
    );

    const focusNodes = useCallback(
      (targetNodeIds: readonly string[], options?: { animate?: boolean }) => {
        if (stageSize.width <= 0 || stageSize.height <= 0) return;
        const insets = getHudInsets(
          stageSize.width,
          stageSize.height,
          Boolean(anchorId),
          inspectorOpen,
          tourActive,
          presenterMode,
        );
        const next = computeFocusTransform(
          layout,
          targetNodeIds,
          stageSize.width,
          stageSize.height,
          insets,
          { preferredScale: 0.96, padding: 64 },
        );
        animateToTransform(next, options?.animate ?? true);
      },
      [
        anchorId,
        animateToTransform,
        inspectorOpen,
        layout,
        presenterMode,
        stageSize.height,
        stageSize.width,
        tourActive,
      ],
    );

    const zoomByFactor = useCallback(
      (factor: number) => {
        cancelAnimation();
        const w = stageSize.width || window.innerWidth;
        const h = stageSize.height || window.innerHeight;
        const insets = getHudInsets(
          w,
          h,
          Boolean(anchorId),
          inspectorOpen,
          tourActive,
          presenterMode,
        );
        const cx = (insets.left ?? 0) + (w - (insets.left ?? 0) - (insets.right ?? 0)) / 2;
        const cy = (insets.top ?? 0) + (h - (insets.top ?? 0) - (insets.bottom ?? 0)) / 2;

        const prev = transformRef.current;
        const nextScale = clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE);
        const wx = (cx - prev.x) / prev.scale;
        const wy = (cy - prev.y) / prev.scale;
        applyTransform({
          x: cx - wx * nextScale,
          y: cy - wy * nextScale,
          scale: nextScale,
        });
      },
      [
        anchorId,
        applyTransform,
        cancelAnimation,
        inspectorOpen,
        presenterMode,
        stageSize.height,
        stageSize.width,
        tourActive,
      ],
    );

    const resetZoom = useCallback(() => {
      const w = stageSize.width || window.innerWidth;
      const h = stageSize.height || window.innerHeight;
      const insets = getHudInsets(
        w,
        h,
        Boolean(anchorId),
        inspectorOpen,
        tourActive,
        presenterMode,
      );
      const left = insets.left ?? 24;
      const right = insets.right ?? 24;
      const top = insets.top ?? 24;
      const bottom = insets.bottom ?? 24;
      const availW = Math.max(120, w - left - right);
      const availH = Math.max(120, h - top - bottom);
      const bounds = layout.contentBounds;

      animateToTransform(
        {
          x: left + (availW - bounds.width) / 2 - bounds.x,
          y: top + (availH - bounds.height) / 2 - bounds.y,
          scale: 1,
        },
        true,
      );
    }, [
      anchorId,
      animateToTransform,
      inspectorOpen,
      layout.contentBounds,
      presenterMode,
      stageSize.height,
      stageSize.width,
      tourActive,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        zoomIn: () => zoomByFactor(1.2),
        zoomOut: () => zoomByFactor(1 / 1.2),
        resetZoom,
        fitToScreen: (options) => runFit({ animate: options?.animate ?? true }),
        focusNodes,
      }),
      [focusNodes, resetZoom, runFit, zoomByFactor],
    );

    // Measure stage dimensions and track resize
    useLayoutEffect(() => {
      const el = stageRef.current;
      if (!el) return;

      const updateSize = (width: number, height: number) => {
        const w = Math.round(width);
        const h = Math.round(height);
        setStageSize((prev) =>
          prev.width === w && prev.height === h ? prev : { width: w, height: h },
        );
      };

      updateSize(el.clientWidth, el.clientHeight);

      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          updateSize(entry.contentRect.width, entry.contentRect.height);
        }
      });
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Auto-Fit or Tour-Focus on initial measurement or when plane / mode / anchor / tour highlights change
    const tourHighlightKey = useMemo(
      () => (tourHighlightIds && tourHighlightIds.size > 0 ? [...tourHighlightIds].sort().join(',') : ''),
      [tourHighlightIds],
    );

    useLayoutEffect(() => {
      if (stageSize.width <= 0 || stageSize.height <= 0) return;
      const fitKey = `${projection.plane}|${projection.mode}|${anchorId ?? ''}|${compactSamePlane}|${tourActive}|${presenterMode}|${tourHighlightKey}`;
      if (!hasInitializedFitRef.current || lastFitKeyRef.current !== fitKey) {
        const shouldAnimate = hasInitializedFitRef.current;
        hasInitializedFitRef.current = true;
        lastFitKeyRef.current = fitKey;

        if (tourActive && tourHighlightIds && tourHighlightIds.size > 0) {
          const visibleTargets = [...tourHighlightIds].filter((id) =>
            projection.visibleNodeIds.has(id),
          );
          if (visibleTargets.length > 0 && visibleTargets.length <= 4) {
            focusNodes(visibleTargets, { animate: shouldAnimate });
            return;
          }
        }
        runFit({ animate: shouldAnimate });
      }
    }, [
      anchorId,
      compactSamePlane,
      focusNodes,
      presenterMode,
      projection.mode,
      projection.plane,
      projection.visibleNodeIds,
      runFit,
      stageSize.height,
      stageSize.width,
      tourActive,
      tourHighlightIds,
      tourHighlightKey,
    ]);

    // Clear hover state when plane or projection changes
    useEffect(() => {
      setHoveredNodeId(null);
      setHoveredEdgeId(null);
    }, [projection.plane, anchorId, compactSamePlane]);

    // Ensure an inspected node is not left hidden behind the newly opened right drawer
    useLayoutEffect(() => {
      if (!inspectorOpen || !inspectedId || stageSize.width <= 900) return;
      const target = layout.nodes.find((n) => n.node.id === inspectedId);
      if (!target) return;
      const current = transformRef.current;
      const safeRight = stageSize.width - 420;
      const screenRight = current.x + (target.rect.x + target.rect.width) * current.scale;
      if (screenRight > safeRight) {
        const screenLeft = current.x + target.rect.x * current.scale;
        const shift = Math.min(screenRight - safeRight, Math.max(0, screenLeft - 24));
        if (shift > 1) {
          applyTransform({ ...current, x: current.x - shift });
        }
      }
    }, [applyTransform, inspectedId, inspectorOpen, layout.nodes, stageSize.width]);

    // Non-passive wheel listener for smooth cursor-centered zoom
    useEffect(() => {
      const stage = stageRef.current;
      if (!stage) return;

      const onWheel = (e: WheelEvent) => {
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            '.atlas-inspector, .atlas-dialog, .atlas-topbar, .atlas-layer-stack, .atlas-bottom-right, .atlas-scope-pill, .atlas-tour-rail',
          )
        ) {
          return;
        }
        e.preventDefault();
        cancelAnimation();

        const rect = stage.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const prev = transformRef.current;
        const rawDelta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        const sensitivity = e.ctrlKey ? 0.0085 : 0.0022;
        const factor = Math.exp(-rawDelta * sensitivity);
        const nextScale = clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE);

        if (Math.abs(nextScale - prev.scale) < 1e-5) return;

        const wx = (mx - prev.x) / prev.scale;
        const wy = (my - prev.y) / prev.scale;
        applyTransform({
          x: mx - wx * nextScale,
          y: my - wy * nextScale,
          scale: nextScale,
        });
      };

      stage.addEventListener('wheel', onWheel, { passive: false });
      return () => stage.removeEventListener('wheel', onWheel);
    }, [applyTransform, cancelAnimation]);

    function handlePointerDown(e: ReactPointerEvent<HTMLElement>) {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.atlas-empty-overlay')) return;

      const startedOnInteractive = Boolean(
        target?.closest('button, a, input, [data-edge-hit="true"]'),
      );

      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: transformRef.current.x,
        originY: transformRef.current.y,
        startedOnInteractive,
        moved: false,
      };
    }

    function handlePointerMove(e: ReactPointerEvent<HTMLElement>) {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      if (!drag.moved) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        cancelAnimation();
        drag.moved = true;
        suppressNextClickRef.current = true;
        setIsPanning(true);
        try {
          stageRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors on synthetic events.
        }
      }

      applyTransform({
        ...transformRef.current,
        x: drag.originX + dx,
        y: drag.originY + dy,
      });
    }

    function finishPointer(e: ReactPointerEvent<HTMLElement>, allowClear: boolean) {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const { moved, startedOnInteractive } = drag;
      dragRef.current = null;
      setIsPanning(false);

      try {
        if (stageRef.current?.hasPointerCapture(e.pointerId)) {
          stageRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors.
      }

      if (moved) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 0);
      } else if (
        allowClear &&
        !startedOnInteractive &&
        !tourActive &&
        (anchorId !== null || inspectedId !== null)
      ) {
        onClearScope();
      }
    }

    const focusNodeId =
      hoveredNodeId ??
      (inspectedId && projection.visibleNodeIds.has(inspectedId) ? inspectedId : null) ??
      (anchorId && projection.visibleNodeIds.has(anchorId) ? anchorId : null);

    const hoveredDirectNeighbors = useMemo(() => {
      const neighbors = new Set<string>();
      if (!hoveredNodeId) return neighbors;
      for (const edge of layout.edges) {
        if (edge.sourceId === hoveredNodeId) neighbors.add(edge.targetId);
        if (edge.targetId === hoveredNodeId) neighbors.add(edge.sourceId);
      }
      return neighbors;
    }, [hoveredNodeId, layout.edges]);

    const planeMeta = PLANE_BY_ID.get(projection.plane);
    const isOverviewLod = transform.scale < LOD_OVERVIEW_THRESHOLD;
    const hasTourHighlight = Boolean(tourHighlightIds && tourHighlightIds.size > 0);

    const stageStyle = {
      '--grid-x': `${transform.x}px`,
      '--grid-y': `${transform.y}px`,
      '--grid-size': `${BASE_GRID_SIZE * transform.scale}px`,
    } as CSSProperties;

    const canvasStyle: CSSProperties = {
      width: `${layout.width}px`,
      height: `${layout.height}px`,
      transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
    };

    const hasEdgeFocus = Boolean(hoveredEdgeId || focusNodeId);

    const activeEdges = useMemo(() => {
      return layout.edges.filter((edge) => {
        if (hoveredEdgeId) return edge.edge.id === hoveredEdgeId;
        if (!focusNodeId) return false;
        return edge.sourceId === focusNodeId || edge.targetId === focusNodeId;
      });
    }, [focusNodeId, hoveredEdgeId, layout.edges]);

    const nodeMetricsById = useMemo(() => {
      const map = new Map<
        string,
        { isWhitespace: boolean; crossCounts: ReturnType<typeof getNodeCrossPlaneCounts> }
      >();
      for (const item of layout.nodes) {
        map.set(item.node.id, {
          isWhitespace: isZeroToolWhitespace(item.node),
          crossCounts: getNodeCrossPlaneCounts(item.node.id),
        });
      }
      return map;
    }, [layout.nodes]);

    const otherPlanes = useMemo(
      () => PLANES.filter((p) => p.id !== projection.plane),
      [projection.plane],
    );

    return (
      <main
        ref={stageRef}
        id="main-content"
        tabIndex={-1}
        className={`atlas-stage ${isPanning ? 'is-panning' : ''}`}
        style={stageStyle}
        aria-label={`${planeMeta?.label ?? 'Spatial'} plane canvas`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, true)}
        onPointerCancel={(e) => finishPointer(e, false)}
        onClickCapture={(e) => {
          if (suppressNextClickRef.current) {
            e.stopPropagation();
            e.preventDefault();
            suppressNextClickRef.current = false;
          }
        }}
      >
        {!projection.isEmptyCompacted && (
          <div className={`atlas-canvas ${isOverviewLod ? 'lod-overview' : ''}`} style={canvasStyle}>
            {layout.groups.map((group) => {
              const displayTitle =
                projection.plane === 'foundations' && group.indexLabel
                  ? group.indexLabel
                  : group.label;
              const canCollapseManually = Boolean(onToggleGroupCollapse);

              if (group.isCollapsed && group.isManuallyCollapsed && canCollapseManually) {
                return (
                  <button
                    key={group.id}
                    type="button"
                    className="atlas-zone is-collapsed is-manual-collapsed"
                    aria-expanded="false"
                    aria-label={`Expand ${group.label} (${group.collapsedCount} nodes)`}
                    style={{
                      left: `${group.rect.x}px`,
                      top: `${group.rect.y}px`,
                      width: `${group.rect.width}px`,
                      height: `${group.rect.height}px`,
                    }}
                    onClick={() => onToggleGroupCollapse?.(group.id)}
                  >
                    <span className="atlas-zone-title-wrap">
                      <ChevronRight size={13} aria-hidden="true" />
                      <span className="atlas-zone-title">{displayTitle}</span>
                    </span>
                    <span className="atlas-zone-meta">
                      {group.collapsedCount} folded · expand
                    </span>
                  </button>
                );
              }

              return (
                <section
                  key={group.id}
                  className={`atlas-zone ${group.isCollapsed ? 'is-collapsed' : ''}`}
                  aria-label={group.label}
                  style={{
                    left: `${group.rect.x}px`,
                    top: `${group.rect.y}px`,
                    width: `${group.rect.width}px`,
                    height: `${group.rect.height}px`,
                  }}
                >
                  {group.isCollapsed ? (
                    <>
                      <h2 className="atlas-zone-title">{displayTitle}</h2>
                      <span className="atlas-zone-meta">
                        0 of {group.totalCount} · collapsed
                      </span>
                    </>
                  ) : (
                    <div className="atlas-zone-header">
                      {canCollapseManually ? (
                        <h2 className="atlas-zone-heading">
                          <button
                            type="button"
                            className="atlas-zone-toggle"
                            aria-expanded="true"
                            title={`Collapse ${group.label}`}
                            onClick={() => onToggleGroupCollapse?.(group.id)}
                          >
                            <ChevronDown size={13} aria-hidden="true" />
                            <span>{displayTitle}</span>
                          </button>
                        </h2>
                      ) : (
                        <h2 className="atlas-zone-title">{displayTitle}</h2>
                      )}
                      <span className="atlas-zone-meta">
                        {group.collapsedCount > 0
                          ? `${group.visibleCount} of ${group.totalCount} · ${group.collapsedCount} unrelated collapsed`
                          : `${group.totalCount} ${group.totalCount === 1 ? 'node' : 'nodes'}`}
                      </span>
                    </div>
                  )}
                </section>
              );
            })}

            <svg
              className="atlas-edges-svg"
              width={layout.width}
              height={layout.height}
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="atlas-arrow-accent"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 2 L 8.5 5 L 1 8 z" fill="var(--concept-accent)" />
                </marker>
                <marker
                  id="atlas-arrow-positive"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 2 L 8.5 5 L 1 8 z" fill="var(--entity-accent)" />
                </marker>
                <marker
                  id="atlas-arrow-danger"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 2 L 8.5 5 L 1 8 z" fill="var(--problem-accent)" />
                </marker>
                <marker
                  id="atlas-arrow-compete"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 2 L 8.5 5 L 1 8 z" fill="var(--tone-amber-dot)" />
                </marker>
                <marker
                  id="atlas-arrow-neutral"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 2 L 8.5 5 L 1 8 z" fill="var(--border-strong)" />
                </marker>
              </defs>

              {layout.edges.map((edge) => {
                const visualTone = getEdgeVisualTone(edge);
                const isTourEdge =
                  hasTourHighlight &&
                  tourHighlightIds!.has(edge.sourceId) &&
                  tourHighlightIds!.has(edge.targetId);
                const isHighlighted = hoveredEdgeId
                  ? edge.edge.id === hoveredEdgeId
                  : isTourEdge ||
                    Boolean(
                      focusNodeId &&
                        (edge.sourceId === focusNodeId || edge.targetId === focusNodeId),
                    );
                const isDimmed = (hasEdgeFocus || hasTourHighlight) && !isHighlighted;
                const useArrow = edge.edge.kind !== 'competes_with';

                return (
                  <g key={edge.edge.id}>
                    <path
                      d={edge.path}
                      className={`atlas-edge-path tone-${visualTone} ${
                        isHighlighted ? 'is-highlighted' : ''
                      } ${isDimmed ? 'is-dimmed' : ''}`}
                      strokeDasharray={edge.dashed ? '6 4' : undefined}
                      markerEnd={useArrow ? `url(#atlas-arrow-${visualTone})` : undefined}
                    />
                    <path
                      d={edge.path}
                      className="atlas-edge-hit"
                      data-edge-hit="true"
                      onMouseEnter={() => setHoveredEdgeId(edge.edge.id)}
                      onMouseLeave={() =>
                        setHoveredEdgeId((prev) => (prev === edge.edge.id ? null : prev))
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectNode(edge.sourceId);
                      }}
                    />
                  </g>
                );
              })}
            </svg>

            {layout.nodes.map((item) => {
              const { node, rect, isAnchor, relationBadges } = item;
              const isSelected = node.id === inspectedId;
              const isTourHighlighted = Boolean(tourHighlightIds?.has(node.id));
              const isSamePlaneHighlighted =
                projection.mode === 'same-plane-focus' &&
                projection.highlightedNodeIds.has(node.id) &&
                !isAnchor;
              const isHoverNeighbor = hoveredDirectNeighbors.has(node.id);
              const isRelated = isSamePlaneHighlighted || isHoverNeighbor;

              const matchesSpotlight = matchesFilters(
                node,
                domainFilter,
                '',
                beyondVibeOnly,
                whitespaceOnly && projection.plane === 'problems',
              );
              const dimmedByTour =
                hasTourHighlight && !isTourHighlighted && !isAnchor && !isSelected;
              const isDimmed =
                projection.dimmedNodeIds.has(node.id) || !matchesSpotlight || dimmedByTour;
              const metrics = nodeMetricsById.get(node.id);
              const isWhitespace = metrics?.isWhitespace ?? false;
              const crossCounts = metrics?.crossCounts ?? {
                foundations: 0,
                problems: 0,
                ecosystem: 0,
              };

              return (
                <button
                  key={node.id}
                  type="button"
                  className={[
                    'atlas-node',
                    `kind-${node.kind}`,
                    isSelected ? 'is-selected' : '',
                    isAnchor ? 'is-anchor' : '',
                    isTourHighlighted ? 'is-tour-highlight' : '',
                    isRelated ? 'is-related' : '',
                    isDimmed ? 'is-dimmed' : '',
                    isWhitespace ? 'is-whitespace' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    left: `${rect.x}px`,
                    top: `${rect.y}px`,
                    width: `${rect.width}px`,
                    height: `${rect.height}px`,
                  }}
                  aria-pressed={isSelected || isAnchor}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() =>
                    setHoveredNodeId((prev) => (prev === node.id ? null : prev))
                  }
                  onFocus={() => setHoveredNodeId(node.id)}
                  onBlur={() => setHoveredNodeId((prev) => (prev === node.id ? null : prev))}
                  onClick={() => onSelectNode(node.id)}
                >
                  {projection.mode === 'compacted' && relationBadges.length > 0 && (
                    <span className="node-relations-row">
                      {relationBadges.map((badge) => (
                        <span
                          key={`${badge.edge.id}-${badge.direction}`}
                          className={`node-relation-chip tone-${badge.tone}`}
                        >
                          {badge.tone === 'danger' ? '! ' : badge.tone === 'positive' ? '+ ' : ''}
                          {badge.label.toUpperCase()}
                        </span>
                      ))}
                    </span>
                  )}

                  <span className="node-main-row">
                    <span
                      className={`node-status-dot ${getNodeStatusClass(node)}`}
                      aria-hidden="true"
                    />
                    <span className="node-title">{node.shortLabel}</span>
                  </span>

                  <span className="node-footer-row">
                    <span className="node-depth-pips">
                      {otherPlanes.map((p) => {
                        const count = crossCounts[p.id];
                        if (count <= 0) return null;
                        return (
                          <span
                            key={p.id}
                            className={`node-depth-pip kind-${p.nodeKind}`}
                            aria-hidden="true"
                          >
                            {KIND_SYMBOL[p.nodeKind]} {count}
                          </span>
                        );
                      })}
                    </span>

                    <span className="node-footer-tags">
                      {node.kind === 'entity' && (
                        <span className="node-micro-badge">
                          {node.marketStatus.toUpperCase()}
                        </span>
                      )}
                      {isWhitespace && <span className="node-whitespace-tag">0 tools</span>}
                    </span>
                  </span>
                </button>
              );
            })}

            {!isOverviewLod && activeEdges.length > 0 && (
              <svg
                className="atlas-edges-svg atlas-edge-labels-svg"
                width={layout.width}
                height={layout.height}
                aria-hidden="true"
              >
                {activeEdges.map((edge) => (
                  <text
                    key={`lbl-${edge.edge.id}`}
                    x={edge.labelX}
                    y={edge.labelY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="atlas-edge-label"
                  >
                    {edge.label}
                  </text>
                ))}
              </svg>
            )}
          </div>
        )}

        {projection.isEmptyCompacted && anchorNode && (
          <div className="atlas-empty-overlay" role="status">
            <h2 className="empty-state-title">
              0 linked {planeMeta?.label.toLowerCase() ?? 'nodes'} for {anchorNode.shortLabel}
            </h2>
            <p className="empty-state-desc">
              This atlas never forces connections. {anchorNode.shortLabel} has no curated structural
              edges on the {planeMeta?.label ?? projection.plane} plane
              {NODE_KIND_TO_PLANE[anchorNode.kind] !== projection.plane ? '.' : ' yet.'}
            </p>
            <button type="button" className="primary-action-btn" onClick={onClearScope}>
              View full {planeMeta?.label ?? projection.plane} plane
            </button>
          </div>
        )}
      </main>
    );
  },
);
