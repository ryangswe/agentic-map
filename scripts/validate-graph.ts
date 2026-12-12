import { ALL_NODES, ALL_EDGES } from '../src/data/index.ts';
import {
  DOMAINS,
  ECOSYSTEM_GROUPS,
  EDGE_META,
  PROBLEM_GROUPS,
  STRATA,
} from '../src/graph/schema.ts';
import type { EdgeKind, GraphNode } from '../src/graph/schema.ts';

const errors: string[] = [];
const warnings: string[] = [];

const nodeIds = new Map<string, GraphNode>();
const validStrata = new Set(STRATA.map((s) => s.id));
const validProblemGroups = new Set(PROBLEM_GROUPS.map((g) => g.id));
const validEcosystemGroups = new Set(ECOSYSTEM_GROUPS.map((g) => g.id));
const validDomains = new Set(DOMAINS.map((d) => d.id));
const validEdgeKinds = new Set(Object.keys(EDGE_META) as EdgeKind[]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

for (const node of ALL_NODES) {
  if (nodeIds.has(node.id)) {
    errors.push(`Duplicate node ID: "${node.id}"`);
  }
  nodeIds.set(node.id, node);

  if (!validStrata.has(node.stratum)) {
    errors.push(`Node "${node.id}" references invalid stratum "${node.stratum}"`);
  }
  if (node.kind === 'problem' && !validProblemGroups.has(node.problemGroup)) {
    errors.push(
      `Problem node "${node.id}" references invalid problemGroup "${String(node.problemGroup)}"`,
    );
  }
  if (node.kind === 'entity' && !validEcosystemGroups.has(node.ecosystemGroup)) {
    errors.push(
      `Entity node "${node.id}" references invalid ecosystemGroup "${String(node.ecosystemGroup)}"`,
    );
  }
  if (node.domains.length === 0) {
    errors.push(`Node "${node.id}" must belong to at least one domain`);
  }
  for (const d of node.domains) {
    if (!validDomains.has(d)) {
      errors.push(`Node "${node.id}" references invalid domain "${d}"`);
    }
  }
  if (!ISO_DATE.test(node.lastReviewed)) {
    errors.push(`Node "${node.id}" has invalid lastReviewed date "${node.lastReviewed}"`);
  }
}

const edgeIds = new Set<string>();
const edgeTriples = new Set<string>();

const ALLOWED_ENDPOINT_KINDS: Record<EdgeKind, [GraphNode['kind'][], GraphNode['kind'][]]> = {
  depends_on: [['concept'], ['concept']],
  breaks_at: [['problem'], ['concept']],
  causes: [['problem'], ['problem']],
  implements: [['entity'], ['concept']],
  targets: [['entity'], ['problem']],
  exposes: [
    ['entity', 'concept'],
    ['problem'],
  ],
  integrates_with: [['entity'], ['entity']],
  competes_with: [['entity'], ['entity']],
};

for (const edge of ALL_EDGES) {
  if (edgeIds.has(edge.id)) {
    errors.push(`Duplicate edge ID: "${edge.id}"`);
  }
  edgeIds.add(edge.id);

  if (!validEdgeKinds.has(edge.kind)) {
    errors.push(`Edge "${edge.id}" has invalid kind "${edge.kind}"`);
    continue;
  }

  if (edge.from === edge.to) {
    errors.push(`Edge "${edge.id}" is a self-loop on "${edge.from}"`);
  }

  const fromNode = nodeIds.get(edge.from);
  const toNode = nodeIds.get(edge.to);

  if (!fromNode) {
    errors.push(`Edge "${edge.id}" references missing source node "${edge.from}"`);
  }
  if (!toNode) {
    errors.push(`Edge "${edge.id}" references missing target node "${edge.to}"`);
  }

  if (fromNode && toNode) {
    const [allowedFrom, allowedTo] = ALLOWED_ENDPOINT_KINDS[edge.kind];
    if (!allowedFrom.includes(fromNode.kind) || !allowedTo.includes(toNode.kind)) {
      errors.push(
        `Edge "${edge.id}" (${edge.kind}) connects ${fromNode.kind}("${fromNode.id}") -> ${toNode.kind}("${toNode.id}"), which violates schema rules`,
      );
    }
  }

  const triple = `${edge.from}|${edge.kind}|${edge.to}`;
  if (edgeTriples.has(triple)) {
    errors.push(`Duplicate semantic edge: ${triple}`);
  }
  edgeTriples.add(triple);
}

// Report zero-coverage unsolved problems (informational, not an error — that's whitespace!)
const targetedProblems = new Set(
  ALL_EDGES.filter((e) => e.kind === 'targets').map((e) => e.to),
);
for (const node of ALL_NODES) {
  if (node.kind === 'problem' && node.status === 'unsolved' && !targetedProblems.has(node.id)) {
    warnings.push(`Unsolved problem with 0 targeting entities (whitespace): "${node.title}"`);
  }
}

console.log(
  `Graph check: ${ALL_NODES.length} nodes (${ALL_NODES.filter((n) => n.kind === 'concept').length} concepts, ${ALL_NODES.filter((n) => n.kind === 'problem').length} problems, ${ALL_NODES.filter((n) => n.kind === 'entity').length} entities), ${ALL_EDGES.length} edges.`,
);

for (const w of warnings) {
  console.log(`  [info] ${w}`);
}

if (errors.length > 0) {
  console.error(`\nGraph validation FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  [error] ${err}`);
  }
  process.exit(1);
}

console.log('Graph validation PASSED.');
