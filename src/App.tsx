import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NODE_KIND_TO_PLANE, PLANES } from './graph/schema.ts';
import type { DomainId, PlaneId } from './graph/schema.ts';
import { getNodeById } from './graph/queries.ts';
import { getAnchorRelationsForNode, projectPlane } from './graph/compaction.ts';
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

const PLANE_BY_ID = new Map(PLANES.map((p) => [p.id, p]));

export function App() {
  const [initialState] = useState(() => parseAtlasUrl(window.location.search));

  const [plane, setPlane] = useState<PlaneId>(initialState.plane);
  const [anchorId, setAnchorId] = useState<string | null>(initialState.anchorId);
  const [inspectedId, setInspectedId] = useState<string | null>(initialState.inspectedId);
  const [anchorHistory, setAnchorHistory] = useState<string[]>(
    initialState.anchorId ? [initialState.anchorId] : [],
  );
  const [domain, setDomain] = useState<DomainId | 'all'>(initialState.domain);
  const [beyondVibeOnly, setBeyondVibeOnly] = useState<boolean>(initialState.beyondVibeOnly);
  const [compactSamePlane, setCompactSamePlane] = useState<boolean>(initialState.compactSamePlane);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [canvasScale, setCanvasScale] = useState(1);

  const canvasRef = useRef<SpatialCanvasHandle>(null);

  const anchorNode = getNodeById(anchorId) ?? null;
  const inspectedNode = getNodeById(inspectedId) ?? null;
  const inspectorOpen = inspectedNode !== null;

  const projection = useMemo(
    () => projectPlane(plane, anchorId, compactSamePlane),
    [plane, anchorId, compactSamePlane],
  );

  const anchorRelations = useMemo(() => {
    if (!anchorNode || !inspectedNode || anchorNode.id === inspectedNode.id) return [];
    return getAnchorRelationsForNode(inspectedNode.id, anchorNode.id);
  }, [anchorNode, inspectedNode]);

  // Sync URL query params and document.title
  useEffect(() => {
    const qs = serializeAtlasUrl({
      plane,
      anchorId,
      inspectedId,
      domain,
      beyondVibeOnly,
      whitespaceOnly: false,
      compactSamePlane,
      tourId: null,
      tourStep: 0,
    });
    const nextUrl = `${window.location.pathname}${qs}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }

    const planeMeta = PLANE_BY_ID.get(plane);
    const planeTitle = planeMeta ? `${planeMeta.index} ${planeMeta.label}` : plane;
    if (inspectedNode) {
      document.title = `${inspectedNode.shortLabel} · ${planeTitle} | Agentic Computing Map`;
    } else if (anchorNode) {
      document.title = `Scoped: ${anchorNode.shortLabel} · ${planeTitle} | Agentic Computing Map`;
    } else {
      document.title = `${planeTitle} | Agentic Computing Map`;
    }
  }, [
    anchorId,
    anchorNode,
    beyondVibeOnly,
    compactSamePlane,
    domain,
    inspectedId,
    inspectedNode,
    plane,
  ]);

  // Support browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseAtlasUrl(window.location.search);
      setPlane(parsed.plane);
      setAnchorId(parsed.anchorId);
      setInspectedId(parsed.inspectedId);
      setAnchorHistory(parsed.anchorId ? [parsed.anchorId] : []);
      setDomain(parsed.domain);
      setBeyondVibeOnly(parsed.beyondVibeOnly);
      setCompactSamePlane(parsed.compactSamePlane);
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

  // Global keyboard shortcuts: ⌘K / Ctrl+K, /, Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLegendOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !inInput && !legendOpen) {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }

      if (e.key === 'Escape' && !paletteOpen && !legendOpen && !e.defaultPrevented) {
        if (inspectedId && anchorId && inspectedId !== anchorId) {
          setInspectedId(null);
        } else if (anchorId !== null || inspectedId !== null) {
          handleClearScope();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anchorId, handleClearScope, inspectedId, legendOpen, paletteOpen]);

  const handleCanvasNodeClick = useCallback(
    (nodeId: string) => {
      const isCrossPlaneCompacted =
        anchorNode !== null && NODE_KIND_TO_PLANE[anchorNode.kind] !== plane;

      if (isCrossPlaneCompacted) {
        // Edge Case #1: 1-click inspects inside cross-plane compacted view without changing anchor
        setInspectedId(nodeId);
        return;
      }

      setAnchorId(nodeId);
      setInspectedId(nodeId);
      setAnchorHistory((prev) => (prev[prev.length - 1] === nodeId ? prev : [...prev, nodeId]));
    },
    [anchorNode, plane],
  );

  const handleFocusAnchor = useCallback((nodeId: string) => {
    const target = getNodeById(nodeId);
    if (!target) return;
    setAnchorId(nodeId);
    setInspectedId(nodeId);
    setPlane(NODE_KIND_TO_PLANE[target.kind]);
    setCompactSamePlane(false);
    setAnchorHistory((prev) => (prev[prev.length - 1] === nodeId ? prev : [...prev, nodeId]));
  }, []);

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

      if (anchorId) {
        const isConnectedToAnchor =
          targetId === anchorId || getAnchorRelationsForNode(targetId, anchorId).length > 0;
        if (isConnectedToAnchor) {
          setPlane(targetPlane);
          setInspectedId(targetId);
          return;
        }
      }

      // Target is unrelated to current anchor (e.g. 2nd-hop jump): pivot cleanly so it's visible
      setPlane(targetPlane);
      setAnchorId(targetId);
      setInspectedId(targetId);
      setCompactSamePlane(false);
      setAnchorHistory((prev) => (prev[prev.length - 1] === targetId ? prev : [...prev, targetId]));
    },
    [anchorId],
  );

  const handlePaletteSelectNode = useCallback((nodeId: string, targetPlane: PlaneId) => {
    setPlane(targetPlane);
    setAnchorId(nodeId);
    setInspectedId(nodeId);
    setCompactSamePlane(false);
    setAnchorHistory((prev) => (prev[prev.length - 1] === nodeId ? prev : [...prev, nodeId]));
    setPaletteOpen(false);
    window.requestAnimationFrame(() => {
      document.getElementById('main-content')?.focus();
    });
  }, []);

  const handleSelectPlane = useCallback((nextPlane: PlaneId) => {
    setPlane(nextPlane);
  }, []);

  return (
    <div className={`atlas-viewport ${inspectorOpen ? 'has-inspector' : ''}`}>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to spatial map canvas
      </a>

      <div className="atlas-top-stack">
        <TopBar
          domain={domain}
          onChangeDomain={setDomain}
          beyondVibeOnly={beyondVibeOnly}
          onToggleBeyondVibe={() => setBeyondVibeOnly((prev) => !prev)}
          onOpenSearch={() => {
            setLegendOpen(false);
            setPaletteOpen(true);
          }}
          onOpenLegend={() => {
            setPaletteOpen(false);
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

      <SpatialCanvas
        ref={canvasRef}
        projection={projection}
        anchorNode={anchorNode}
        inspectedId={inspectedId}
        domainFilter={domain}
        beyondVibeOnly={beyondVibeOnly}
        compactSamePlane={compactSamePlane}
        inspectorOpen={inspectorOpen}
        onSelectNode={handleCanvasNodeClick}
        onClearScope={handleClearScope}
        onScaleChange={setCanvasScale}
      />

      <LayerStack
        activePlane={plane}
        anchorId={anchorId}
        onSelectPlane={handleSelectPlane}
      />

      <ZoomLegendBar
        plane={plane}
        scale={canvasScale}
        minScale={MIN_SCALE}
        maxScale={MAX_SCALE}
        onZoomIn={() => canvasRef.current?.zoomIn()}
        onZoomOut={() => canvasRef.current?.zoomOut()}
        onResetZoom={() => canvasRef.current?.resetZoom()}
        onFit={() => canvasRef.current?.fitToScreen()}
      />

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

      <LegendDialog open={legendOpen} onClose={() => setLegendOpen(false)} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectNode={handlePaletteSelectNode}
      />
    </div>
  );
}

export default App;
