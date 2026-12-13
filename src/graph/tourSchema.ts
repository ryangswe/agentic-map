import type { DomainId, PlaneId } from './schema.ts';

export interface TourStep {
  id: string;
  plane: PlaneId;
  anchorId?: string | null;
  inspectedId?: string | null;
  compactSamePlane?: boolean;
  domain?: DomainId | 'all';
  beyondVibeOnly?: boolean;
  whitespaceOnly?: boolean;
  highlightIds?: string[];
  headline: string;
  narration: string;
  showInspector?: boolean;
}

export interface Tour {
  id: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  audience: string;
  steps: TourStep[];
}
