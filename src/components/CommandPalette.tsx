import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Search, X } from 'lucide-react';
import { ALL_NODES } from '../data/index.ts';
import {
  CONCEPT_MATURITY_LABELS,
  DOMAINS,
  ENTITY_STATUS_LABELS,
  NODE_KIND_TO_PLANE,
  PLANES,
  PROBLEM_STATUS_LABELS,
} from '../graph/schema.ts';
import type { GraphNode, PlaneId } from '../graph/schema.ts';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectNode: (nodeId: string, plane: PlaneId) => void;
}

const PLANE_BADGE_LABELS: Record<GraphNode['kind'], string> = {
  concept: '◆ 01 Foundations',
  problem: '▲ 02 Problems',
  entity: '● 03 Ecosystem',
};

const domainMap = new Map(DOMAINS.map((d) => [d.id, d]));

function getNodeStatusLabel(node: GraphNode): { label: string; className: string } {
  switch (node.kind) {
    case 'concept':
      return {
        label: CONCEPT_MATURITY_LABELS[node.maturity],
        className: `status-${node.maturity}`,
      };
    case 'problem':
      return {
        label: PROBLEM_STATUS_LABELS[node.status],
        className: `status-${node.status}`,
      };
    case 'entity':
      return {
        label: ENTITY_STATUS_LABELS[node.marketStatus],
        className: `status-${node.marketStatus}`,
      };
  }
}

function scoreNodeMatch(node: GraphNode, query: string): number {
  const titleLower = node.title.toLowerCase();
  const shortLower = node.shortLabel.toLowerCase();

  if (titleLower.startsWith(query) || shortLower.startsWith(query)) return 0;
  if (titleLower.includes(query) || shortLower.includes(query)) return 1;

  const domainText = node.domains
    .map((d) => {
      const meta = domainMap.get(d);
      return meta ? `${d} ${meta.shortLabel} ${meta.label}` : d;
    })
    .join(' ')
    .toLowerCase();

  if (
    node.id.toLowerCase().includes(query) ||
    node.summary.toLowerCase().includes(query) ||
    domainText.includes(query)
  ) {
    return 2;
  }

  let deepFields = '';
  if (node.kind === 'concept') {
    deepFields = [
      node.sweAnalog,
      node.vibeTrap,
      node.disciplinedPattern,
      ...node.failureModes,
    ].join(' ');
  } else if (node.kind === 'problem') {
    deepFields = [node.whyHard, node.whoFeelsIt, ...node.whatBreaks].join(' ');
  } else {
    deepFields = [
      node.whatItIs,
      node.marketReality,
      node.entityType,
      ...node.tradeoffs,
    ].join(' ');
  }

  return deepFields.toLowerCase().includes(query) ? 3 : -1;
}

export function CommandPalette({ open, onClose, onSelectNode }: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const titleId = useId();
  const inputId = useId();
  const listboxId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setActiveIndex(0);
      dialog.showModal();
      const raf = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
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

  const trimmedQuery = query.trim().toLowerCase();

  const { groups, flatResults } = useMemo(() => {
    if (!trimmedQuery) {
      const grouped = PLANES.map((plane) => {
        const items = ALL_NODES.filter((n) => n.kind === plane.nodeKind);
        return { plane, items };
      }).filter((g) => g.items.length > 0);
      return {
        groups: grouped,
        flatResults: grouped.flatMap((g) => g.items),
      };
    }

    const ranked = ALL_NODES.map((node) => ({
      node,
      rank: scoreNodeMatch(node, trimmedQuery),
    }))
      .filter((entry) => entry.rank >= 0)
      .sort((a, b) => a.rank - b.rank || a.node.title.localeCompare(b.node.title))
      .map((entry) => entry.node);

    return {
      groups: null,
      flatResults: ranked,
    };
  }, [trimmedQuery]);

  // Clamp activeIndex whenever results change
  const safeActiveIndex =
    flatResults.length === 0 ? -1 : Math.min(activeIndex, flatResults.length - 1);

  useEffect(() => {
    if (safeActiveIndex < 0) return;
    const el = itemRefs.current[safeActiveIndex];
    el?.scrollIntoView({ block: 'nearest' });
  }, [safeActiveIndex, flatResults.length]);

  function closeDialog() {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      onClose();
    }
  }

  function selectNode(node: GraphNode) {
    onSelectNode(node.id, NODE_KIND_TO_PLANE[node.kind]);
  }

  function handleInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (flatResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = flatResults[safeActiveIndex >= 0 ? safeActiveIndex : 0];
      if (target) {
        selectNode(target);
      }
    }
  }

  const activeNode = safeActiveIndex >= 0 ? flatResults[safeActiveIndex] : undefined;
  const activeOptionId = activeNode ? `${listboxId}-${activeNode.id}` : undefined;

  let renderIndex = 0;

  const renderResultItem = (node: GraphNode) => {
    const idx = renderIndex++;
    const isActive = idx === safeActiveIndex;
    const status = getNodeStatusLabel(node);

    return (
      <div
        key={node.id}
        ref={(el) => {
          itemRefs.current[idx] = el;
        }}
        id={`${listboxId}-${node.id}`}
        role="option"
        aria-selected={isActive}
        className={`command-palette-item ${isActive ? 'is-active' : ''}`}
        onMouseEnter={() => setActiveIndex(idx)}
        onClick={() => selectNode(node)}
      >
        <div className="command-palette-item-main">
          <div className="command-palette-item-top">
            <span className={`kind-badge kind-${node.kind}`}>
              {PLANE_BADGE_LABELS[node.kind]}
            </span>
            <span className="command-palette-item-title">{node.title}</span>
          </div>
          <span className="command-palette-item-summary">{node.summary}</span>
        </div>

        <div className="command-palette-item-meta">
          <span className={`status-badge ${status.className}`}>{status.label}</span>
        </div>
      </div>
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className="atlas-dialog command-palette"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
    >
      <h1 id={titleId} className="visually-hidden">
        Search Agentic Computing Map
      </h1>

      <div className="command-palette-search">
        <Search size={17} className="command-palette-search-icon" aria-hidden="true" />
        <label htmlFor={inputId} className="visually-hidden">
          Search concepts, problems, and ecosystem nodes
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          className="command-palette-input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Jump to any concept, problem, or ecosystem tool…"
          autoFocus
        />
        <button
          type="button"
          className="icon-btn"
          aria-label="Close search"
          onClick={closeDialog}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <div
        id={listboxId}
        role="listbox"
        aria-label="Matching atlas nodes"
        className="command-palette-results"
      >
        {flatResults.length === 0 ? (
          <div className="command-palette-empty">
            No nodes match &ldquo;{query.trim()}&rdquo;. Try a concept, failure mode, or tool name.
          </div>
        ) : groups ? (
          groups.map((group) => {
            const groupLabelId = `${listboxId}-group-${group.plane.id}`;
            return (
              <div key={group.plane.id} role="group" aria-labelledby={groupLabelId}>
                <div id={groupLabelId} className="command-palette-group-label">
                  {group.plane.index} · {group.plane.label} ({group.items.length})
                </div>
                {group.items.map(renderResultItem)}
              </div>
            );
          })
        ) : (
          flatResults.map(renderResultItem)
        )}
      </div>

      <div className="command-palette-footer">
        <div className="command-palette-hints">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>↵</kbd> jump to plane
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
        <span aria-live="polite" aria-atomic="true">
          {flatResults.length} {flatResults.length === 1 ? 'node' : 'nodes'}
        </span>
      </div>
    </dialog>
  );
}
