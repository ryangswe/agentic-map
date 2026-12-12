import { useEffect, useRef, useState } from 'react';
import { Check, Crosshair, ExternalLink, Link2, X } from 'lucide-react';
import {
  CONCEPT_MATURITY_LABELS,
  DOMAINS,
  EDGE_META,
  ENTITY_STATUS_LABELS,
  NODE_KIND_TO_PLANE,
  PLANES,
  PROBLEM_ORIGIN_LABELS,
  PROBLEM_STATUS_LABELS,
  STRATA,
} from '../graph/schema.ts';
import type { GraphEdge, GraphNode, PlaneId } from '../graph/schema.ts';
import { getNodeRelations, getProblemCoverage } from '../graph/queries.ts';

export interface AnchorRelationInfo {
  edge: GraphEdge;
  direction: 'outgoing' | 'incoming';
  label: string;
  tone: 'neutral' | 'positive' | 'danger' | 'accent';
  note?: string;
}

interface NodeInspectorProps {
  node: GraphNode | null;
  onSelectNode: (nodeId: string) => void;
  onClose: () => void;
  anchorNode?: GraphNode | null;
  anchorRelations?: AnchorRelationInfo[];
  onFocusAnchor?: (nodeId: string) => void;
  onJumpToNode?: (nodeId: string, plane: PlaneId) => void;
}

const KIND_LABELS: Record<GraphNode['kind'], string> = {
  concept: '◆ Concept',
  problem: '▲ Problem',
  entity: '● Entity',
};

const stratumById = new Map(STRATA.map((s) => [s.id, s]));
const domainById = new Map(DOMAINS.map((d) => [d.id, d]));
const planeById = new Map(PLANES.map((p) => [p.id, p]));

export function NodeInspector({
  node,
  onSelectNode,
  onClose,
  anchorNode,
  anchorRelations,
  onFocusAnchor,
  onJumpToNode,
}: NodeInspectorProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCopied(false);
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [node?.id]);

  if (!node) {
    return (
      <aside className="inspector-pane atlas-inspector scrollable-pane" aria-label="Node field manual">
        <div className="empty-state">
          <p>Select any concept, problem, or tool to open its field manual and graph connections.</p>
        </div>
      </aside>
    );
  }

  const currentPlane = NODE_KIND_TO_PLANE[node.kind];
  const rawRelations = getNodeRelations(node.id);
  const relations = [...rawRelations].sort((a, b) => {
    const aPlane = NODE_KIND_TO_PLANE[a.other.kind];
    const bPlane = NODE_KIND_TO_PLANE[b.other.kind];
    const aCross = aPlane !== currentPlane ? 0 : 1;
    const bCross = bPlane !== currentPlane ? 0 : 1;
    if (aCross !== bCross) return aCross - bCross;
    const aOrder = planeById.get(aPlane)?.order ?? 99;
    const bOrder = planeById.get(bPlane)?.order ?? 99;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.other.title.localeCompare(b.other.title);
  });

  const stratum = stratumById.get(node.stratum);
  const isWhitespace =
    node.kind === 'problem' &&
    node.status === 'unsolved' &&
    getProblemCoverage(node.id).targetingEntities.length === 0;

  const showPivot = Boolean(anchorNode && anchorNode.id !== node.id && onFocusAnchor);
  const showAnchorRelations = Boolean(
    anchorNode && anchorNode.id !== node.id && anchorRelations && anchorRelations.length > 0,
  );
  const primaryAnchorTone = anchorRelations?.[0]?.tone ?? 'neutral';

  function handleCopyLink() {
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => {
        setCopied(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          copyTimerRef.current = null;
        }, 1800);
      })
      .catch(() => {});
  }

  function handleRelationClick(targetId: string, targetPlane: PlaneId) {
    if (onJumpToNode) {
      onJumpToNode(targetId, targetPlane);
    } else {
      onSelectNode(targetId);
    }
  }

  return (
    <aside className="inspector-pane atlas-inspector scrollable-pane" aria-label="Node field manual">
      <div className="inspector-header">
        <div>
          <div className="card-badges">
            <span className={`kind-badge kind-${node.kind}`}>{KIND_LABELS[node.kind]}</span>
            {node.kind === 'concept' && (
              <span className={`status-badge status-${node.maturity}`}>
                {CONCEPT_MATURITY_LABELS[node.maturity]}
              </span>
            )}
            {node.kind === 'problem' && (
              <span className={`status-badge status-${node.status}`}>
                {PROBLEM_STATUS_LABELS[node.status]}
              </span>
            )}
            {node.kind === 'entity' && (
              <span className={`status-badge status-${node.marketStatus}`}>
                {ENTITY_STATUS_LABELS[node.marketStatus]}
              </span>
            )}
            {isWhitespace && <span className="node-whitespace-tag">0 tools</span>}
          </div>
          <h2 className="inspector-title">{node.title}</h2>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Close inspector"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <p className="inspector-summary">{node.summary}</p>

      {showPivot && anchorNode && onFocusAnchor && (
        <div className="inspector-pivot-card">
          <button
            type="button"
            className="focus-anchor-btn"
            onClick={() => onFocusAnchor(node.id)}
          >
            <Crosshair size={15} aria-hidden="true" />
            <span>Focus map on this node</span>
          </button>
          <p className="inspector-pivot-hint">
            Pivot anchor from {anchorNode.shortLabel}
          </p>
        </div>
      )}

      {showAnchorRelations && anchorNode && anchorRelations && (
        <div
          className={`anchor-relation-callout tone-${primaryAnchorTone}`}
          aria-label={`Relation to ${anchorNode.shortLabel}`}
        >
          <h3 className="anchor-relation-heading">
            Relation to {anchorNode.shortLabel}
          </h3>
          {anchorRelations.map((rel) => (
            <div key={`${rel.edge.id}-${rel.direction}`} className="anchor-relation-item">
              <span className={`relation-verb tone-${rel.tone}`}>
                {anchorNode.shortLabel} · {rel.label} · {node.shortLabel}
              </span>
              {rel.note && <p className="anchor-relation-note">{rel.note}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="inspector-actions">
        <button type="button" className="icon-btn" onClick={handleCopyLink}>
          {copied ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy link'}</span>
        </button>

        {node.kind === 'entity' && node.url && (
          <a
            href={node.url}
            target="_blank"
            rel="noreferrer"
            className="icon-btn"
            style={{ textDecoration: 'none' }}
          >
            <ExternalLink size={14} aria-hidden="true" />
            <span>Site</span>
          </a>
        )}
      </div>

      {node.kind === 'concept' && (
        <>
          <section className="manual-section">
            <h3>SWE Analog</h3>
            <p>{node.sweAnalog}</p>
          </section>

          <section className="manual-section">
            <h3>The Vibe Trap vs. Disciplined Pattern</h3>
            <div className="contrast-pair">
              <div className="contrast-box contrast-trap">
                <span className="contrast-label">The Vibe Trap</span>
                {node.vibeTrap}
              </div>
              <div className="contrast-box contrast-pattern">
                <span className="contrast-label">Disciplined Pattern</span>
                {node.disciplinedPattern}
              </div>
            </div>
          </section>

          <section className="manual-section">
            <h3>Failure Modes</h3>
            <ul className="manual-list">
              {node.failureModes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      {node.kind === 'problem' && (
        <>
          <section className="manual-section">
            <h3>Problem Origin</h3>
            <span className="origin-badge">{PROBLEM_ORIGIN_LABELS[node.origin]}</span>
          </section>

          <section className="manual-section">
            <h3>Why It&apos;s Hard</h3>
            <p>{node.whyHard}</p>
          </section>

          <section className="manual-section">
            <h3>Who Feels It</h3>
            <p>{node.whoFeelsIt}</p>
          </section>

          <section className="manual-section">
            <h3>What Breaks</h3>
            <ul className="manual-list">
              {node.whatBreaks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      {node.kind === 'entity' && (
        <>
          <section className="manual-section">
            <h3>What It Is</h3>
            <p>{node.whatItIs}</p>
          </section>

          <section className="manual-section">
            <h3>Market Reality</h3>
            <p>{node.marketReality}</p>
          </section>

          <section className="manual-section">
            <h3>Tradeoffs</h3>
            <ul className="manual-list">
              {node.tradeoffs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section className="manual-section">
        <h3>Cross-Plane Links ({relations.length})</h3>
        {relations.length === 0 ? (
          <p>
            No explicit edges recorded yet—this node stands on its own without forced connections.
          </p>
        ) : (
          <ul className="relations-list" role="list">
            {relations.map((rel) => {
              const meta = EDGE_META[rel.edge.kind];
              const verb = rel.direction === 'outgoing' ? meta.label : meta.inverseLabel;
              const targetPlane = NODE_KIND_TO_PLANE[rel.other.kind];
              const planeMeta = planeById.get(targetPlane);
              const isCrossPlane = targetPlane !== currentPlane;

              return (
                <li key={`${rel.edge.id}-${rel.direction}`}>
                  <button
                    type="button"
                    className="relation-row-btn"
                    onClick={() => handleRelationClick(rel.other.id, targetPlane)}
                  >
                    <span className="relation-top">
                      <span className={`relation-verb tone-${meta.tone}`}>{verb}</span>
                      {planeMeta && (
                        <span className={`plane-jump-hint plane-${targetPlane}`}>
                          {planeMeta.index} {planeMeta.label}
                          {isCrossPlane ? ' →' : ''}
                        </span>
                      )}
                    </span>
                    <span className="relation-target">{rel.other.title}</span>
                    {rel.edge.note && <span className="relation-note">{rel.edge.note}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="inspector-meta-footer">
        <span>{stratum?.label}</span>
        <span>
          {node.domains.map((d) => domainById.get(d)?.shortLabel ?? d).join(' · ')}
        </span>
        <span>reviewed {node.lastReviewed}</span>
      </div>
    </aside>
  );
}
