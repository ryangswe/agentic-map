import { useState } from 'react';
import { Check, Compass, ExternalLink, Link2, X } from 'lucide-react';
import {
  CONCEPT_MATURITY_LABELS,
  DOMAINS,
  EDGE_META,
  ENTITY_STATUS_LABELS,
  PROBLEM_ORIGIN_LABELS,
  PROBLEM_STATUS_LABELS,
  STRATA,
} from '../graph/schema.ts';
import type { GraphNode } from '../graph/schema.ts';
import { getNodeRelations } from '../graph/queries.ts';

interface NodeInspectorProps {
  node: GraphNode | null;
  onSelectNode: (nodeId: string) => void;
  onExploreNeighborhood: (nodeId: string) => void;
  onClose: () => void;
}

const KIND_LABELS: Record<GraphNode['kind'], string> = {
  concept: '◆ Concept',
  problem: '▲ Problem',
  entity: '● Entity',
};

const stratumById = new Map(STRATA.map((s) => [s.id, s]));
const domainById = new Map(DOMAINS.map((d) => [d.id, d]));

export function NodeInspector({
  node,
  onSelectNode,
  onExploreNeighborhood,
  onClose,
}: NodeInspectorProps) {
  const [copied, setCopied] = useState(false);

  if (!node) {
    return (
      <aside className="inspector-pane scrollable-pane" aria-label="Node field manual">
        <div className="empty-state">
          <p>Select any concept, problem, or tool to open its field manual and graph connections.</p>
        </div>
      </aside>
    );
  }

  const relations = getNodeRelations(node.id);
  const stratum = stratumById.get(node.stratum);

  function handleCopyLink() {
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  }

  return (
    <aside className="inspector-pane scrollable-pane" aria-label="Node field manual">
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

      <div className="inspector-actions">
        <button
          type="button"
          className="primary-action-btn"
          onClick={() => onExploreNeighborhood(node.id)}
        >
          <Compass size={15} aria-hidden="true" />
          <span>Explore neighborhood ({relations.length})</span>
        </button>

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

      <p className="inspector-summary">{node.summary}</p>

      {node.kind === 'concept' && (
        <>
          <section className="manual-section">
            <h3>Traditional SWE Analog</h3>
            <p>{node.sweAnalog}</p>
          </section>

          <section className="manual-section">
            <h3>Vibe-Coding Trap vs. Disciplined Pattern</h3>
            <div className="contrast-pair">
              <div className="contrast-box contrast-trap">
                <span className="contrast-label">Trap</span>
                {node.vibeTrap}
              </div>
              <div className="contrast-box contrast-pattern">
                <span className="contrast-label">Production Pattern</span>
                {node.disciplinedPattern}
              </div>
            </div>
          </section>

          <section className="manual-section">
            <h3>Known Failure Modes</h3>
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
            <h3>Why It Is Still Hard</h3>
            <p>{node.whyHard}</p>
          </section>

          <section className="manual-section">
            <h3>Who Feels It Today</h3>
            <p>{node.whoFeelsIt}</p>
          </section>

          <section className="manual-section">
            <h3>What Breaks If Ignored</h3>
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
            <h3>What It Actually Is</h3>
            <p>{node.whatItIs}</p>
          </section>

          <section className="manual-section">
            <h3>Market Reality & Defensibility</h3>
            <p>{node.marketReality}</p>
          </section>

          <section className="manual-section">
            <h3>Tradeoffs & Blind Spots</h3>
            <ul className="manual-list">
              {node.tradeoffs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section className="manual-section">
        <h3>Graph Connections ({relations.length})</h3>
        {relations.length === 0 ? (
          <p>
            No explicit edges recorded yet—this node stands on its own without forced connections.
          </p>
        ) : (
          <ul className="relations-list" role="list">
            {relations.map((rel) => {
              const meta = EDGE_META[rel.edge.kind];
              const verb = rel.direction === 'outgoing' ? meta.label : meta.inverseLabel;
              return (
                <li key={`${rel.edge.id}-${rel.direction}`}>
                  <button
                    type="button"
                    className="relation-row-btn"
                    onClick={() => onSelectNode(rel.other.id)}
                  >
                    <span className="relation-top">
                      <span className={`relation-verb tone-${meta.tone}`}>{verb}</span>
                      <span className="relation-target">{rel.other.title}</span>
                    </span>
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
