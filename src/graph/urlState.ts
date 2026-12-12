import { NODE_KIND_TO_PLANE } from './schema.ts';
import type { DomainId, PlaneId } from './schema.ts';
import { getNodeById } from './queries.ts';

export interface AtlasUrlState {
  plane: PlaneId;
  anchorId: string | null;
  inspectedId: string | null;
  domain: DomainId | 'all';
  beyondVibeOnly: boolean;
  compactSamePlane: boolean;
}

export const DEFAULT_ATLAS_URL_STATE: AtlasUrlState = {
  plane: 'foundations',
  anchorId: null,
  inspectedId: null,
  domain: 'all',
  beyondVibeOnly: false,
  compactSamePlane: false,
};

const VALID_PLANES = new Set<string>(['foundations', 'problems', 'ecosystem']);
const VALID_DOMAINS = new Set<string>(['all', 'universal', 'swe', 'personal', 'enterprise']);

function isPlaneId(value: string | null): value is PlaneId {
  return value !== null && VALID_PLANES.has(value);
}

function isDomainOrAll(value: string | null): value is DomainId | 'all' {
  return value !== null && VALID_DOMAINS.has(value);
}

export function parseAtlasUrl(search: string): AtlasUrlState {
  const raw = search.startsWith('?') ? search.slice(1) : search;
  if (!raw.trim()) {
    return { ...DEFAULT_ATLAS_URL_STATE };
  }

  const params = new URLSearchParams(raw);
  const rawPlane = params.get('plane');
  const rawView = params.get('view');
  const legacyNode = getNodeById(params.get('node')) ?? null;

  let plane: PlaneId = 'foundations';
  if (isPlaneId(rawPlane)) {
    plane = rawPlane;
  } else if (rawView === 'concepts') {
    plane = 'foundations';
  } else if (rawView === 'faults') {
    plane = 'problems';
  } else if (rawView === 'ecosystem') {
    plane = 'ecosystem';
  } else if (rawView === 'neighborhood' && legacyNode) {
    plane = NODE_KIND_TO_PLANE[legacyNode.kind];
  }

  const explicitAnchor = getNodeById(params.get('anchor'))?.id ?? null;
  const explicitInspect = getNodeById(params.get('inspect'))?.id ?? null;

  const anchorId =
    explicitAnchor ?? (rawView === 'neighborhood' && legacyNode ? legacyNode.id : null);
  const inspectedId =
    explicitInspect ?? (rawView === 'neighborhood' && legacyNode ? legacyNode.id : null);

  const rawDomain = params.get('domain');
  const domain: DomainId | 'all' = isDomainOrAll(rawDomain) ? rawDomain : 'all';

  const beyondVibeOnly = params.get('lens') === 'beyond-vibe';
  const rawCompact = params.get('compact');
  const compactSamePlane = anchorId !== null && (rawCompact === '1' || rawCompact === 'true');

  return {
    plane,
    anchorId,
    inspectedId,
    domain,
    beyondVibeOnly,
    compactSamePlane,
  };
}

export function serializeAtlasUrl(state: AtlasUrlState): string {
  const params = new URLSearchParams();

  if (state.plane !== 'foundations') {
    params.set('plane', state.plane);
  }
  if (state.anchorId) {
    params.set('anchor', state.anchorId);
  }
  if (state.inspectedId) {
    params.set('inspect', state.inspectedId);
  }
  if (state.domain !== 'all') {
    params.set('domain', state.domain);
  }
  if (state.beyondVibeOnly) {
    params.set('lens', 'beyond-vibe');
  }
  if (state.compactSamePlane && state.anchorId) {
    params.set('compact', '1');
  }

  const qs = params.toString();
  return qs ? `?${qs}` : '';
}
