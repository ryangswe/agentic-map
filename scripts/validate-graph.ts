import { ALL_NODES, ALL_EDGES, ALL_TOURS } from '../src/data/index.ts';
import {
  DOMAINS,
  ECOSYSTEM_GROUPS,
  EDGE_META,
  NODE_KIND_TO_PLANE,
  PLANES,
  PROBLEM_GROUPS,
  STRATA,
} from '../src/graph/schema.ts';
import type { EdgeKind, GraphNode } from '../src/graph/schema.ts';

const errors: string[] = [];
const warnings: string[] = [];

const nodeIds = new Map<string, GraphNode>();
const validPlanes = new Set(PLANES.map((p) => p.id));
const validStrata = new Set(STRATA.map((s) => s.id));
const validProblemGroups = new Set(PROBLEM_GROUPS.map((g) => g.id));
const validEcosystemGroups = new Set(ECOSYSTEM_GROUPS.map((g) => g.id));
const validDomains = new Set(DOMAINS.map((d) => d.id));
const validEdgeKinds = new Set(Object.keys(EDGE_META) as EdgeKind[]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const KEBAB_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

// Validate guided tours
const tourIds = new Set<string>();
let totalTourSteps = 0;

for (const tour of ALL_TOURS) {
  if (!KEBAB_ID.test(tour.id)) {
    errors.push(`Tour "${tour.id}" must use a lowercase kebab-case ID`);
  }
  if (tourIds.has(tour.id)) {
    errors.push(`Duplicate tour ID: "${tour.id}"`);
  }
  tourIds.add(tour.id);

  if (!tour.title.trim()) {
    errors.push(`Tour "${tour.id}" must have a non-empty title`);
  }
  if (!tour.subtitle.trim()) {
    errors.push(`Tour "${tour.id}" must have a non-empty subtitle`);
  }
  if (!Number.isFinite(tour.estimatedMinutes) || tour.estimatedMinutes <= 0) {
    errors.push(`Tour "${tour.id}" must have a positive estimatedMinutes value`);
  }
  if (tour.steps.length === 0) {
    errors.push(`Tour "${tour.id}" must have at least one step`);
    continue;
  }

  const stepIds = new Set<string>();
  for (const step of tour.steps) {
    totalTourSteps++;
    if (!KEBAB_ID.test(step.id)) {
      errors.push(`Tour "${tour.id}" step "${step.id}" must use a lowercase kebab-case ID`);
    }
    if (stepIds.has(step.id)) {
      errors.push(`Tour "${tour.id}" has duplicate step ID "${step.id}"`);
    }
    stepIds.add(step.id);

    if (!validPlanes.has(step.plane)) {
      errors.push(`Tour "${tour.id}" step "${step.id}" references invalid plane "${String(step.plane)}"`);
    }
    if (step.domain && step.domain !== 'all' && !validDomains.has(step.domain)) {
      errors.push(`Tour "${tour.id}" step "${step.id}" references invalid domain "${String(step.domain)}"`);
    }
    if (step.anchorId && !nodeIds.has(step.anchorId)) {
      errors.push(`Tour "${tour.id}" step "${step.id}" references missing anchorId "${step.anchorId}"`);
    }
    if (step.inspectedId && !nodeIds.has(step.inspectedId)) {
      errors.push(`Tour "${tour.id}" step "${step.id}" references missing inspectedId "${step.inspectedId}"`);
    }
    if (step.showInspector && !step.inspectedId && !step.anchorId) {
      errors.push(`Tour "${tour.id}" step "${step.id}" sets showInspector without inspectedId or anchorId`);
    }
    if (step.highlightIds) {
      for (const hid of step.highlightIds) {
        const target = nodeIds.get(hid);
        if (!target) {
          errors.push(`Tour "${tour.id}" step "${step.id}" references missing highlightId "${hid}"`);
        } else if (NODE_KIND_TO_PLANE[target.kind] !== step.plane) {
          errors.push(
            `Tour "${tour.id}" step "${step.id}" highlights "${hid}" (${NODE_KIND_TO_PLANE[target.kind]}), which is not on step plane "${step.plane}"`,
          );
        }
      }
    }
    if (!step.headline.trim()) {
      errors.push(`Tour "${tour.id}" step "${step.id}" must have a non-empty headline`);
    }
    if (!step.narration.trim()) {
      errors.push(`Tour "${tour.id}" step "${step.id}" must have a non-empty narration`);
    }
  }
}

console.log(
  `Graph check: ${ALL_NODES.length} nodes (${ALL_NODES.filter((n) => n.kind === 'concept').length} concepts, ${ALL_NODES.filter((n) => n.kind === 'problem').length} problems, ${ALL_NODES.filter((n) => n.kind === 'entity').length} entities), ${ALL_EDGES.length} edges, ${ALL_TOURS.length} tours (${totalTourSteps} steps).`,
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
