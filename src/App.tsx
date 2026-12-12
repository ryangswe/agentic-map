import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Compass,
  HelpCircle,
  Layers,
  Network,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { DOMAINS } from './graph/schema.ts';
import type { DomainId } from './graph/schema.ts';
import { GRAPH_STATS, getNodeById } from './graph/queries.ts';
import { ConceptMapView } from './components/ConceptMapView.tsx';
import { FaultLinesView } from './components/FaultLinesView.tsx';
import { NeighborhoodView } from './components/NeighborhoodView.tsx';
import { EcosystemView } from './components/EcosystemView.tsx';
import { NodeInspector } from './components/NodeInspector.tsx';
import { LegendDialog } from './components/LegendDialog.tsx';
import { ThemeToggle } from './components/ThemeToggle.tsx';

type ViewId = 'concepts' | 'faults' | 'neighborhood' | 'ecosystem';

const VIEW_TABS: {
  id: ViewId;
  label: string;
  count?: number;
  icon: typeof Layers;
}[] = [
  { id: 'concepts', label: 'Concept Map', count: GRAPH_STATS.concepts, icon: Layers },
  { id: 'faults', label: 'Fault Lines', count: GRAPH_STATS.problems, icon: AlertTriangle },
  { id: 'neighborhood', label: 'Neighborhood', icon: Compass },
  { id: 'ecosystem', label: 'Ecosystem', count: GRAPH_STATS.entities, icon: Network },
];

function parseInitialState(): {
  view: ViewId;
  nodeId: string;
  domain: DomainId | 'all';
  beyondVibe: boolean;
} {
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view');
  const view: ViewId =
    rawView === 'concepts' ||
    rawView === 'faults' ||
    rawView === 'neighborhood' ||
    rawView === 'ecosystem'
      ? rawView
      : 'concepts';

  const rawNode = params.get('node');
  const nodeId = rawNode && getNodeById(rawNode) ? rawNode : 'behavioral-verification';

  const rawDomain = params.get('domain');
  const domain: DomainId | 'all' =
    rawDomain === 'universal' ||
    rawDomain === 'swe' ||
    rawDomain === 'personal' ||
    rawDomain === 'enterprise'
      ? rawDomain
      : 'all';

  const beyondVibe = params.get('lens') === 'beyond-vibe';

  return { view, nodeId, domain, beyondVibe };
}

export function App() {
  const initial = useRef(parseInitialState()).current;

  const [view, setView] = useState<ViewId>(initial.view);
  const [selectedId, setSelectedId] = useState<string | null>(initial.nodeId);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [neighborhoodCenter, setNeighborhoodCenter] = useState<string>(initial.nodeId);
  const [traversalHistory, setTraversalHistory] = useState<string[]>([initial.nodeId]);
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>(initial.domain);
  const [beyondVibeOnly, setBeyondVibeOnly] = useState<boolean>(initial.beyondVibe);
  const [searchQuery, setSearchQuery] = useState('');
  const [legendOpen, setLegendOpen] = useState(false);

  const searchInputId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedNode = getNodeById(selectedId) ?? null;

  // Keep URL query params and document.title in sync for bookmarking/sharing
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('view', view);
    if (selectedId) params.set('node', selectedId);
    if (domainFilter !== 'all') params.set('domain', domainFilter);
    if (beyondVibeOnly) params.set('lens', 'beyond-vibe');

    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);

    const activeTabLabel = VIEW_TABS.find((t) => t.id === view)?.label ?? 'Map';
    document.title = selectedNode
      ? `${selectedNode.shortLabel} · ${activeTabLabel} | Agentic Computing Map`
      : `${activeTabLabel} | Agentic Computing Map`;
  }, [view, selectedId, domainFilter, beyondVibeOnly, selectedNode]);

  // Global "/" shortcut to focus search
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function handleSelectNode(nodeId: string) {
    setSelectedId(nodeId);
    setInspectorOpen(true);
    if (view === 'neighborhood') {
      handleNavigateNeighborhood(nodeId);
    }
  }

  function handleNavigateNeighborhood(nodeId: string) {
    setNeighborhoodCenter(nodeId);
    setSelectedId(nodeId);
    setInspectorOpen(true);
    setTraversalHistory((prev) =>
      prev[prev.length - 1] === nodeId ? prev : [...prev, nodeId],
    );
  }

  function handleExploreNeighborhood(nodeId: string) {
    setView('neighborhood');
    handleNavigateNeighborhood(nodeId);
  }

  function handleNeighborhoodBack() {
    setTraversalHistory((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.slice(0, -1);
      const target = next[next.length - 1];
      setNeighborhoodCenter(target);
      setSelectedId(target);
      return next;
    });
  }

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIdx = (idx + 1) % VIEW_TABS.length;
      setView(VIEW_TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIdx = (idx - 1 + VIEW_TABS.length) % VIEW_TABS.length;
      setView(VIEW_TABS[prevIdx].id);
      tabRefs.current[prevIdx]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setView(VIEW_TABS[0].id);
      tabRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = VIEW_TABS.length - 1;
      setView(VIEW_TABS[last].id);
      tabRefs.current[last]?.focus();
    }
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to map content
      </a>

      <header className="app-header">
        <div className="brand-block">
          <h1 className="brand-title">
            <span className="brand-mark" aria-hidden="true">
              AG
            </span>
            Agentic Computing Map
          </h1>
          <p className="brand-subtitle">
            Typed knowledge graph · Concepts, open fault lines &amp; ecosystem reality
          </p>
        </div>

        <div className="header-actions">
          <span className="stat-pill">
            {GRAPH_STATS.concepts} concepts · {GRAPH_STATS.unsolvedProblems} unsolved gaps ·{' '}
            {GRAPH_STATS.edges} typed edges
          </span>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setLegendOpen(true)}
          >
            <HelpCircle size={15} aria-hidden="true" />
            <span>How it works</span>
          </button>

          <ThemeToggle />
        </div>
      </header>

      <div className="toolbar-band">
        <nav aria-label="Map projections">
          <div className="view-tabs" role="tablist" aria-label="Graph views">
            {VIEW_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const isSelected = view === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  className="view-tab"
                  onClick={() => setView(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && <span className="tab-count">{tab.count}</span>}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="filter-controls">
          {view !== 'neighborhood' && (
            <>
              <div className="pill-group" role="group" aria-label="Domain filter">
                <button
                  type="button"
                  className="filter-pill"
                  aria-pressed={domainFilter === 'all'}
                  onClick={() => setDomainFilter('all')}
                >
                  All
                </button>
                {DOMAINS.map((domain) => (
                  <button
                    key={domain.id}
                    type="button"
                    className="filter-pill"
                    aria-pressed={domainFilter === domain.id}
                    onClick={() => setDomainFilter(domain.id)}
                  >
                    {domain.shortLabel}
                  </button>
                ))}
              </div>

              {(view === 'concepts' || view === 'faults') && (
                <button
                  type="button"
                  className="filter-pill vibe-pill"
                  aria-pressed={beyondVibeOnly}
                  onClick={() => setBeyondVibeOnly((prev) => !prev)}
                >
                  <Sparkles size={13} aria-hidden="true" />
                  <span>Beyond vibe coding</span>
                </button>
              )}

              <div className="search-wrap">
                <label htmlFor={searchInputId} className="visually-hidden">
                  Filter nodes by keyword
                </label>
                <Search size={14} className="search-icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id={searchInputId}
                  type="search"
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter (/ to focus)…"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear"
                    aria-label="Clear filter"
                    onClick={() => setSearchQuery('')}
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className={`workspace-grid ${inspectorOpen ? '' : 'inspector-closed'}`}>
        <main
          id="main-content"
          tabIndex={-1}
          className="stage-pane"
          role="tabpanel"
          aria-labelledby={`tab-${view}`}
        >
          {view === 'concepts' && (
            <ConceptMapView
              selectedId={selectedId}
              domainFilter={domainFilter}
              searchQuery={searchQuery}
              beyondVibeOnly={beyondVibeOnly}
              onSelectNode={handleSelectNode}
            />
          )}

          {view === 'faults' && (
            <FaultLinesView
              selectedId={selectedId}
              domainFilter={domainFilter}
              searchQuery={searchQuery}
              beyondVibeOnly={beyondVibeOnly}
              onSelectNode={handleSelectNode}
            />
          )}

          {view === 'neighborhood' && (
            <NeighborhoodView
              centerId={neighborhoodCenter}
              history={traversalHistory}
              onNavigateNode={handleNavigateNeighborhood}
              onGoBack={handleNeighborhoodBack}
            />
          )}

          {view === 'ecosystem' && (
            <EcosystemView
              selectedId={selectedId}
              domainFilter={domainFilter}
              searchQuery={searchQuery}
              onSelectNode={handleSelectNode}
            />
          )}
        </main>

        {inspectorOpen && (
          <NodeInspector
            node={selectedNode}
            onSelectNode={handleSelectNode}
            onExploreNeighborhood={handleExploreNeighborhood}
            onClose={() => setInspectorOpen(false)}
          />
        )}
      </div>

      <LegendDialog open={legendOpen} onClose={() => setLegendOpen(false)} />
    </div>
  );
}

export default App;
