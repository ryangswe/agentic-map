export type NodeKind = 'concept' | 'problem' | 'entity';

export type PlaneId = 'foundations' | 'problems' | 'ecosystem';

export type DomainId = 'universal' | 'swe' | 'personal' | 'enterprise';

export type StratumId =
  | 'substrate-context'
  | 'tools-runtime'
  | 'verification-trust'
  | 'security-agency'
  | 'coordination-topology';

export type ProblemGroupId =
  | 'technical-bottlenecks'
  | 'human-ux-friction'
  | 'economic-incentive'
  | 'hype-vs-commoditized';

export type EcosystemGroupId =
  | 'harnesses-workflows'
  | 'runtimes-protocols'
  | 'verification-observability'
  | 'identity-consent';

export type ConceptMaturity =
  | 'solved'
  | 'transitional'
  | 'unsolved'
  | 'hype-heavy';

export type ProblemStatus =
  | 'unsolved'
  | 'active-frontier'
  | 'hype-misdiagnosed'
  | 'largely-solved';

export type ProblemOrigin =
  | 'technical'
  | 'ux-human'
  | 'economic-incentive'
  | 'organizational';

export type EntityMarketStatus =
  | 'protocol'
  | 'bundled'
  | 'consolidated'
  | 'crowded'
  | 'early'
  | 'adjacent';

export type EntityType = 'company' | 'tool' | 'protocol' | 'oss-project';

export type EdgeKind =
  | 'depends_on'
  | 'breaks_at'
  | 'causes'
  | 'implements'
  | 'targets'
  | 'exposes'
  | 'integrates_with'
  | 'competes_with';

interface BaseNode {
  id: string;
  kind: NodeKind;
  title: string;
  shortLabel: string;
  stratum: StratumId;
  domains: DomainId[];
  summary: string;
  lastReviewed: string;
  beyondVibeCoding?: boolean;
}

export interface ConceptNode extends BaseNode {
  kind: 'concept';
  maturity: ConceptMaturity;
  sweAnalog: string;
  vibeTrap: string;
  disciplinedPattern: string;
  failureModes: string[];
}

export interface ProblemNode extends BaseNode {
  kind: 'problem';
  problemGroup: ProblemGroupId;
  status: ProblemStatus;
  origin: ProblemOrigin;
  whyHard: string;
  whoFeelsIt: string;
  whatBreaks: string[];
}

export interface EntityNode extends BaseNode {
  kind: 'entity';
  ecosystemGroup: EcosystemGroupId;
  entityType: EntityType;
  marketStatus: EntityMarketStatus;
  whatItIs: string;
  marketReality: string;
  tradeoffs: string[];
  url?: string;
}

export type GraphNode = ConceptNode | ProblemNode | EntityNode;

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  kind: EdgeKind;
  note?: string;
}

export interface StratumMeta {
  id: StratumId;
  label: string;
  shortLabel: string;
  subtitle: string;
  order: number;
}

export interface PlaneMeta {
  id: PlaneId;
  index: string;
  label: string;
  subtitle: string;
  nodeKind: NodeKind;
  order: number;
}

export interface ProblemGroupMeta {
  id: ProblemGroupId;
  label: string;
  subtitle: string;
  order: number;
}

export interface EcosystemGroupMeta {
  id: EcosystemGroupId;
  label: string;
  subtitle: string;
  order: number;
}

export interface DomainMeta {
  id: DomainId;
  label: string;
  shortLabel: string;
}

export const PLANES: PlaneMeta[] = [
  {
    id: 'foundations',
    index: '01',
    label: 'Foundations',
    subtitle: 'Durable architectural primitives',
    nodeKind: 'concept',
    order: 1,
  },
  {
    id: 'problems',
    index: '02',
    label: 'Problems',
    subtitle: 'Causal fault lines & open bottlenecks',
    nodeKind: 'problem',
    order: 2,
  },
  {
    id: 'ecosystem',
    index: '03',
    label: 'Ecosystem',
    subtitle: 'Tools, protocols & market reality',
    nodeKind: 'entity',
    order: 3,
  },
];

export const PLANE_TO_NODE_KIND: Record<PlaneId, NodeKind> = {
  foundations: 'concept',
  problems: 'problem',
  ecosystem: 'entity',
};

export const NODE_KIND_TO_PLANE: Record<NodeKind, PlaneId> = {
  concept: 'foundations',
  problem: 'problems',
  entity: 'ecosystem',
};

export const STRATA: StratumMeta[] = [
  {
    id: 'substrate-context',
    label: 'Substrate & Context',
    shortLabel: 'Substrate',
    subtitle: 'Attention budgets, compaction, repo legibility, and durable memory.',
    order: 1,
  },
  {
    id: 'tools-runtime',
    label: 'Tools & Execution Runtimes',
    shortLabel: 'Runtime',
    subtitle: 'Protocols, sandboxes, and long-lived stateful agent sessions.',
    order: 2,
  },
  {
    id: 'verification-trust',
    label: 'Verification, Trust & "Done"',
    shortLabel: 'Verification',
    subtitle: 'Ground-truth feedback loops, behavioral diffs, and audit evidence.',
    order: 3,
  },
  {
    id: 'security-agency',
    label: 'Security, Identity & Agency',
    shortLabel: 'Security',
    subtitle: 'Capability-scoped credentials, taint tracking, and blast-radius gates.',
    order: 4,
  },
  {
    id: 'coordination-topology',
    label: 'Coordination & Topology',
    shortLabel: 'Coordination',
    subtitle: 'Human-agent supervision surfaces, consent UX, and multi-agent boundaries.',
    order: 5,
  },
];

export const PROBLEM_GROUPS: ProblemGroupMeta[] = [
  {
    id: 'technical-bottlenecks',
    label: 'Technical Bottlenecks',
    subtitle: 'Verification gaps, taint propagation, compaction loss, and compute scaling.',
    order: 1,
  },
  {
    id: 'human-ux-friction',
    label: 'Human & UX Friction',
    subtitle: 'Approval fatigue, consent boundaries, and supervising async parallel loops.',
    order: 2,
  },
  {
    id: 'economic-incentive',
    label: 'Economic & Incentive',
    subtitle: 'Misaligned platform incentives, anti-bot walls, and vendor lock-in.',
    order: 3,
  },
  {
    id: 'hype-vs-commoditized',
    label: 'Hype vs. Commoditized',
    subtitle: 'Misdiagnosed multi-agent patterns and largely solved container primitives.',
    order: 4,
  },
];

export const ECOSYSTEM_GROUPS: EcosystemGroupMeta[] = [
  {
    id: 'harnesses-workflows',
    label: 'Harnesses & Workflows',
    subtitle: 'Coding harnesses, autonomous agent suites, and human-agent coordination surfaces.',
    order: 1,
  },
  {
    id: 'runtimes-protocols',
    label: 'Runtimes & Protocols',
    subtitle: 'Tool protocols, durable session multiplexers, and stateful microVM sandboxes.',
    order: 2,
  },
  {
    id: 'verification-observability',
    label: 'Verification & Observability',
    subtitle: 'Execution receipts, behavioral diffing, and trajectory trace tooling.',
    order: 3,
  },
  {
    id: 'identity-consent',
    label: 'Identity & Consent',
    subtitle: 'Scoped non-human identities, OAuth token vaults, and action-level guardrails.',
    order: 4,
  },
];

export const DOMAINS: DomainMeta[] = [
  { id: 'universal', label: 'Universal Core', shortLabel: 'Core' },
  { id: 'swe', label: 'Software Engineering', shortLabel: 'SWE' },
  { id: 'personal', label: 'Personal & White-Collar', shortLabel: 'Personal' },
  { id: 'enterprise', label: 'Enterprise Ops', shortLabel: 'Enterprise' },
];

export const EDGE_META: Record<
  EdgeKind,
  { label: string; inverseLabel: string; tone: 'neutral' | 'positive' | 'danger' | 'accent' }
> = {
  depends_on: { label: 'depends on', inverseLabel: 'required by', tone: 'neutral' },
  breaks_at: { label: 'surfaces around', inverseLabel: 'exposed to problem', tone: 'danger' },
  causes: { label: 'compounds into', inverseLabel: 'triggered by', tone: 'danger' },
  implements: { label: 'implements', inverseLabel: 'implemented by', tone: 'accent' },
  targets: { label: 'targets / mitigates', inverseLabel: 'targeted by', tone: 'positive' },
  exposes: { label: 'exposes / worsens', inverseLabel: 'worsened by', tone: 'danger' },
  integrates_with: { label: 'integrates with', inverseLabel: 'integrates with', tone: 'neutral' },
  competes_with: { label: 'competes with', inverseLabel: 'competes with', tone: 'neutral' },
};

export const CONCEPT_MATURITY_LABELS: Record<ConceptMaturity, string> = {
  solved: 'Solved / Commodity',
  transitional: 'Transitional',
  unsolved: 'Open / Unsolved',
  'hype-heavy': 'Crowded / Hype-Heavy',
};

export const PROBLEM_STATUS_LABELS: Record<ProblemStatus, string> = {
  unsolved: 'Structurally Unsolved',
  'active-frontier': 'Active Frontier',
  'hype-misdiagnosed': 'Misdiagnosed / Hype',
  'largely-solved': 'Largely Solved',
};

export const PROBLEM_ORIGIN_LABELS: Record<ProblemOrigin, string> = {
  technical: 'Technical Gap',
  'ux-human': 'Human / UX Bottleneck',
  'economic-incentive': 'Economic / Incentive Friction',
  organizational: 'Org / Process Gap',
};

export const ENTITY_STATUS_LABELS: Record<EntityMarketStatus, string> = {
  protocol: 'Protocol / OSS Standard',
  bundled: 'Bundled by Incumbent / Lab',
  consolidated: 'Consolidated / Acquired',
  crowded: 'Crowded / Commoditizing',
  early: 'Early / Independent',
  adjacent: 'Adjacent Surface',
};
