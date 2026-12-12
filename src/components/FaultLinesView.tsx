import { AlertTriangle } from 'lucide-react';
import { PROBLEMS } from '../data/index.ts';
import {
  PROBLEM_ORIGIN_LABELS,
  PROBLEM_STATUS_LABELS,
} from '../graph/schema.ts';
import type { DomainId, ProblemStatus } from '../graph/schema.ts';
import { getProblemCoverage, matchesFilters } from '../graph/queries.ts';

interface FaultLinesViewProps {
  selectedId: string | null;
  domainFilter: DomainId | 'all';
  searchQuery: string;
  beyondVibeOnly: boolean;
  onSelectNode: (id: string) => void;
}

const STATUS_GROUPS: { status: ProblemStatus; description: string }[] = [
  {
    status: 'unsolved',
    description:
      'Genuine bottlenecks across technical, UX, and economic axes. Look for 0-tool whitespace.',
  },
  {
    status: 'active-frontier',
    description: 'Working patterns and early infrastructure exist, but sharp operational edges remain.',
  },
  {
    status: 'hype-misdiagnosed',
    description: 'Popular patterns that frequently degrade reliability or burn tokens needlessly.',
  },
  {
    status: 'largely-solved',
    description: 'Commoditized infrastructure—useful to adopt, risky to mistake for a startup moat.',
  },
];

export function FaultLinesView({
  selectedId,
  domainFilter,
  searchQuery,
  beyondVibeOnly,
  onSelectNode,
}: FaultLinesViewProps) {
  const visibleProblems = PROBLEMS.filter((p) =>
    matchesFilters(p, domainFilter, searchQuery, beyondVibeOnly),
  );

  return (
    <section aria-labelledby="faults-view-heading">
      <div className="view-intro">
        <div>
          <h2 id="faults-view-heading">Fault Lines — Open Problems &amp; Missing Primitives</h2>
          <p>
            Problems live as first-class nodes, regardless of whether they arise from a technical
            primitive, human UX, or economic incentives. Coverage badges show which tools{' '}
            <strong>target</strong> a gap vs. <strong>expose / worsen</strong> it.
          </p>
        </div>
      </div>

      {visibleProblems.length === 0 ? (
        <div className="empty-state">
          <p>No problems match the active domain or search filter.</p>
        </div>
      ) : (
        STATUS_GROUPS.map((group) => {
          const items = visibleProblems.filter((p) => p.status === group.status);
          if (items.length === 0) return null;

          return (
            <div key={group.status} className="fault-group">
              <div className="fault-group-header">
                <span className={`status-badge status-${group.status}`}>
                  {PROBLEM_STATUS_LABELS[group.status]}
                </span>
                <h3 className="fault-group-title">{items.length} tracked</h3>
                <p className="fault-group-desc">{group.description}</p>
              </div>

              <ul className="card-grid" role="list">
                {items.map((problem) => {
                  const coverage = getProblemCoverage(problem.id);
                  const isSelected = selectedId === problem.id;
                  const isWhitespace =
                    problem.status === 'unsolved' && coverage.targetingEntities.length === 0;

                  return (
                    <li key={problem.id} className="card-grid-item">
                      <button
                        type="button"
                        className={`node-card kind-border-problem ${isSelected ? 'is-selected' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => onSelectNode(problem.id)}
                      >
                        <div className="card-top">
                          <div className="card-badges">
                            <span className="origin-badge">
                              {PROBLEM_ORIGIN_LABELS[problem.origin]}
                            </span>
                            {isWhitespace && (
                              <span className="whitespace-flag">
                                <AlertTriangle size={11} aria-hidden="true" />0 tools · Whitespace
                              </span>
                            )}
                          </div>
                          <h4 className="card-title">{problem.title}</h4>
                        </div>

                        <div>
                          <p className="card-summary">{problem.summary}</p>
                          <div className="coverage-row">
                            {coverage.targetingEntities.map((e) => (
                              <span key={e.id} className="cov-chip cov-target">
                                + {e.shortLabel}
                              </span>
                            ))}
                            {coverage.exposingEntities.map((e) => (
                              <span key={e.id} className="cov-chip cov-expose">
                                ! {e.shortLabel}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="card-footer">
                          <span>
                            {coverage.relatedConcepts.length > 0
                              ? `◆ ${coverage.relatedConcepts.map((c) => c.shortLabel).join(', ')}`
                              : 'No single tech primitive'}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })
      )}
    </section>
  );
}
