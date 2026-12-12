export type NodeKind = 'concept' | 'problem' | 'entity';

export type DomainId = 'universal' | 'swe' | 'personal' | 'enterprise';

export type StratumId =
  | 'substrate-context'
  | 'tools-runtime'
  | 'verification-trust'
  | 'security-agency'
  | 'coordination-topology';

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
  status: ProblemStatus;
  origin: ProblemOrigin;
  whyHard: string;
  whoFeelsIt: string;
  whatBreaks: string[];
}

export interface EntityNode extends BaseNode {
  kind: 'entity';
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
  subtitle: string;
  order: number;
}

export interface DomainMeta {
  id: DomainId;
  label: string;
  shortLabel: string;
}

export const STRATA: StratumMeta[] = [
  {
    id: 'substrate-context',
    label: 'Substrate & Context',
    subtitle: 'Attention budgets, compaction, repo legibility, and durable memory.',
    order: 1,
  },
  {
    id: 'tools-runtime',
    label: 'Tools & Execution Runtimes',
    subtitle: 'Protocols, sandboxes, and long-lived stateful agent sessions.',
    order: 2,
  },
  {
    id: 'verification-trust',
    label: 'Verification, Trust & "Done"',
    subtitle: 'Ground-truth feedback loops, behavioral diffs, and audit evidence.',
    order: 3,
  },
  {
    id: 'security-agency',
    label: 'Security, Identity & Agency',
    subtitle: 'Capability-scoped credentials, taint tracking, and blast-radius gates.',
    order: 4,
  },
  {
    id: 'coordination-topology',
    label: 'Coordination & Topology',
    subtitle: 'Human-agent supervision surfaces, consent UX, and multi-agent boundaries.',
    order: 5,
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
