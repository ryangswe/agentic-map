import { Compass, HelpCircle, Search, Sparkles } from 'lucide-react';
import type { DomainId, PlaneId } from '../graph/schema.ts';
import { ThemeToggle } from './ThemeToggle.tsx';

interface TopBarProps {
  plane: PlaneId;
  domain: DomainId | 'all';
  onChangeDomain: (domain: DomainId | 'all') => void;
  beyondVibeOnly: boolean;
  onToggleBeyondVibe: () => void;
  whitespaceOnly: boolean;
  whitespaceCount: number;
  onToggleWhitespace: () => void;
  tourActive: boolean;
  onOpenTours: () => void;
  onOpenSearch: () => void;
  onOpenLegend: () => void;
}

const DOMAIN_LENS_OPTIONS: { id: DomainId | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'swe', label: 'SWE' },
  { id: 'personal', label: 'Personal' },
  { id: 'enterprise', label: 'Enterprise' },
];

export function TopBar({
  plane,
  domain,
  onChangeDomain,
  beyondVibeOnly,
  onToggleBeyondVibe,
  whitespaceOnly,
  whitespaceCount,
  onToggleWhitespace,
  tourActive,
  onOpenTours,
  onOpenSearch,
  onOpenLegend,
}: TopBarProps) {
  const showWhitespaceLens = plane === 'problems' || whitespaceOnly;

  return (
    <header className="atlas-topbar">
      <div className="topbar-filters">
        <div className="topbar-brand">
          <span className="topbar-mark" aria-hidden="true">
            <svg viewBox="0 0 18 18" width="15" height="15" fill="none">
              <path
                d="M4.5 12.5L9 4.5L13.5 12.5H4.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="9" cy="4.5" r="1.8" fill="currentColor" />
              <circle cx="4.5" cy="12.5" r="1.8" fill="currentColor" />
              <circle cx="13.5" cy="12.5" r="1.8" fill="currentColor" />
            </svg>
          </span>
          <h1 className="topbar-title">Agentic Computing Map</h1>
        </div>

        <div className="pill-group" role="group" aria-label="Domain lens">
          {DOMAIN_LENS_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className="filter-pill"
              aria-pressed={domain === option.id}
              onClick={() => onChangeDomain(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="topbar-actions">
        {showWhitespaceLens && (
          <button
            type="button"
            className="filter-pill whitespace-pill"
            aria-pressed={whitespaceOnly}
            onClick={onToggleWhitespace}
            title="Highlight unsolved problems with 0 targeting tools"
          >
            <span className="whitespace-pill-dot" aria-hidden="true" />
            <span>0 tools ({whitespaceCount})</span>
          </button>
        )}

        <button
          type="button"
          className="filter-pill vibe-pill"
          aria-pressed={beyondVibeOnly}
          onClick={onToggleBeyondVibe}
        >
          <Sparkles size={13} aria-hidden="true" />
          <span>Beyond Vibe Coding</span>
        </button>

        <button
          type="button"
          className="filter-pill tours-pill"
          aria-pressed={tourActive}
          onClick={onOpenTours}
        >
          <Compass size={13} aria-hidden="true" />
          <span>Tours</span>
        </button>

        <button
          type="button"
          className="topbar-search-btn"
          aria-keyshortcuts="Meta+k Control+k /"
          onClick={onOpenSearch}
        >
          <Search size={14} aria-hidden="true" />
          <span>Search</span>
          <kbd aria-hidden="true">⌘K</kbd>
        </button>

        <button
          type="button"
          className="icon-btn hud-icon-btn"
          aria-label="How this spatial atlas works"
          title="How this spatial atlas works"
          onClick={onOpenLegend}
        >
          <HelpCircle size={15} aria-hidden="true" />
        </button>

        <ThemeToggle />
      </div>
    </header>
  );
}
