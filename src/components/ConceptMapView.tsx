import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CONCEPTS } from '../data/index.ts';
import {
  CONCEPT_MATURITY_LABELS,
  STRATA,
} from '../graph/schema.ts';
import type { DomainId } from '../graph/schema.ts';
import { getConceptTelemetry, matchesFilters } from '../graph/queries.ts';

interface ConceptMapViewProps {
  selectedId: string | null;
  domainFilter: DomainId | 'all';
  searchQuery: string;
  beyondVibeOnly: boolean;
  onSelectNode: (id: string) => void;
}

export function ConceptMapView({
  selectedId,
  domainFilter,
  searchQuery,
  beyondVibeOnly,
  onSelectNode,
}: ConceptMapViewProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const visibleConcepts = CONCEPTS.filter((c) =>
    matchesFilters(c, domainFilter, searchQuery, beyondVibeOnly),
  );

  const activeFocusId =
    hoveredId ?? (visibleConcepts.some((c) => c.id === selectedId) ? selectedId : null);
  const activeTelemetry = activeFocusId ? getConceptTelemetry(activeFocusId) : null;
  const upstreamSet = new Set(activeTelemetry?.upstreamIds ?? []);
  const downstreamSet = new Set(activeTelemetry?.downstreamIds ?? []);

  return (
    <section aria-labelledby="concepts-view-heading">
      <div className="view-intro">
        <div>
          <h2 id="concepts-view-heading">Concept Map — Durable Architectural Primitives</h2>
          <p>
            Slow-moving engineering foundations arranged by architectural stratum. Hover or select
            any concept to highlight its prerequisite dependencies and inspect live problem heat.
          </p>
        </div>
      </div>

      {visibleConcepts.length === 0 ? (
        <div className="empty-state">
          <p>No concepts match the active domain or search filter.</p>
        </div>
      ) : (
        <div className="strata-stack">
          {STRATA.map((stratum) => {
            const stratumConcepts = visibleConcepts.filter((c) => c.stratum === stratum.id);
            if (stratumConcepts.length === 0) return null;

            return (
              <div key={stratum.id} className="stratum-band">
                <div className="stratum-header">
                  <span className="stratum-index">0{stratum.order}</span>
                  <h3 className="stratum-title">{stratum.label}</h3>
                  <p className="stratum-subtitle">{stratum.subtitle}</p>
                </div>

                <ul className="card-grid" role="list">
                  {stratumConcepts.map((concept) => {
                    const telemetry = getConceptTelemetry(concept.id);
                    const isSelected = selectedId === concept.id;
                    const isUpstream = upstreamSet.has(concept.id);
                    const isDownstream = downstreamSet.has(concept.id);
                    const isFocused = activeFocusId === concept.id;
                    const isDimmed =
                      activeFocusId !== null && !isFocused && !isUpstream && !isDownstream;

                    const cardClasses = [
                      'node-card',
                      isSelected ? 'is-selected' : '',
                      isUpstream || isDownstream ? 'is-related' : '',
                      isDimmed ? 'is-dimmed' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <li key={concept.id} className="card-grid-item">
                        <button
                          type="button"
                          className={cardClasses}
                          aria-pressed={isSelected}
                          onClick={() => onSelectNode(concept.id)}
                          onMouseEnter={() => setHoveredId(concept.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onFocus={() => setHoveredId(concept.id)}
                          onBlur={() => setHoveredId(null)}
                        >
                          <div className="card-top">
                            <div className="card-badges">
                              <span className={`status-badge status-${concept.maturity}`}>
                                {CONCEPT_MATURITY_LABELS[concept.maturity]}
                              </span>
                              {concept.beyondVibeCoding && (
                                <span
                                  className="mini-chip"
                                  style={{
                                    background: 'var(--bg-subtle)',
                                    color: 'var(--ink-secondary)',
                                  }}
                                >
                                  <Sparkles size={11} aria-hidden="true" />
                                  Core step
                                </span>
                              )}
                            </div>
                            <h4 className="card-title">{concept.title}</h4>
                          </div>

                          <p className="card-summary">{concept.summary}</p>

                          <div className="card-footer">
                            <span
                              className={telemetry.openProblemCount > 0 ? 'telemetry-hot' : ''}
                            >
                              ▲ {telemetry.openProblemCount} open{' '}
                              {telemetry.openProblemCount === 1 ? 'problem' : 'problems'}
                            </span>
                            <span className="telemetry-entity">
                              ● {telemetry.entityCount}{' '}
                              {telemetry.entityCount === 1 ? 'impl' : 'impls'}
                            </span>
                            {isUpstream && <span className="rel-hint">↑ required</span>}
                            {isDownstream && <span className="rel-hint">↓ builds on</span>}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
