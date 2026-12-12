import { useState } from 'react';
import { ENTITIES } from '../data/index.ts';
import { ENTITY_STATUS_LABELS } from '../graph/schema.ts';
import type { DomainId, EntityMarketStatus } from '../graph/schema.ts';
import { getEntityConnections, matchesFilters } from '../graph/queries.ts';

interface EcosystemViewProps {
  selectedId: string | null;
  domainFilter: DomainId | 'all';
  searchQuery: string;
  onSelectNode: (id: string) => void;
}

const MARKET_FILTERS: (EntityMarketStatus | 'all')[] = [
  'all',
  'protocol',
  'early',
  'bundled',
  'consolidated',
  'crowded',
  'adjacent',
];

const ENTITY_TYPE_LABELS = {
  company: 'Company',
  tool: 'Tool',
  protocol: 'Protocol',
  'oss-project': 'OSS Project',
} as const;

export function EcosystemView({
  selectedId,
  domainFilter,
  searchQuery,
  onSelectNode,
}: EcosystemViewProps) {
  const [marketFilter, setMarketFilter] = useState<EntityMarketStatus | 'all'>('all');

  const visibleEntities = ENTITIES.filter((entity) => {
    if (!matchesFilters(entity, domainFilter, searchQuery, false)) return false;
    if (marketFilter !== 'all' && entity.marketStatus !== marketFilter) return false;
    return true;
  });

  return (
    <section aria-labelledby="ecosystem-view-heading">
      <div className="view-intro">
        <div>
          <h2 id="ecosystem-view-heading">Ecosystem — Tools, Protocols &amp; Companies</h2>
          <p>
            Fast-moving implementations stamped with market reality and review dates. Companies are
            multi-node bundles: they can implement multiple foundations, target one problem, and
            simultaneously expose another.
          </p>
        </div>
      </div>

      <div className="pill-group" style={{ marginBlockEnd: '1rem' }} aria-label="Filter by market status">
        {MARKET_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className="filter-pill"
            aria-pressed={marketFilter === status}
            onClick={() => setMarketFilter(status)}
          >
            {status === 'all' ? 'All Market States' : ENTITY_STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      {visibleEntities.length === 0 ? (
        <div className="empty-state">
          <p>No tools or companies match the current filters.</p>
        </div>
      ) : (
        <ul className="card-grid" role="list">
          {visibleEntities.map((entity) => {
            const conns = getEntityConnections(entity.id);
            const isSelected = selectedId === entity.id;

            return (
              <li key={entity.id} className="card-grid-item">
                <button
                  type="button"
                  className={`node-card kind-border-entity ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectNode(entity.id)}
                >
                  <div className="card-top">
                    <div className="card-badges">
                      <span className="origin-badge">{ENTITY_TYPE_LABELS[entity.entityType]}</span>
                      <span className={`status-badge status-${entity.marketStatus}`}>
                        {ENTITY_STATUS_LABELS[entity.marketStatus]}
                      </span>
                    </div>
                    <h3 className="card-title">{entity.title}</h3>
                  </div>

                  <div>
                    <p className="card-summary">{entity.summary}</p>
                    <div className="coverage-row">
                      {conns.implementsConcepts.map((c) => (
                        <span key={c.id} className="mini-chip kind-concept">
                          ◆ {c.shortLabel}
                        </span>
                      ))}
                      {conns.targetsProblems.map((p) => (
                        <span key={p.id} className="cov-chip cov-target">
                          targets: {p.shortLabel}
                        </span>
                      ))}
                      {conns.exposesProblems.map((p) => (
                        <span key={p.id} className="cov-chip cov-expose">
                          exposes: {p.shortLabel}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="card-footer">
                    <span>reviewed {entity.lastReviewed}</span>
                    <span style={{ marginInlineStart: 'auto' }}>
                      {(() => {
                        const count =
                          conns.implementsConcepts.length +
                          conns.targetsProblems.length +
                          conns.exposesProblems.length +
                          conns.peerEntities.length;
                        return `${count} ${count === 1 ? 'edge' : 'edges'}`;
                      })()}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
