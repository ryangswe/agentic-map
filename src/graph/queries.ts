import {
  ALL_NODES,
  ALL_EDGES,
  CONCEPTS,
  PROBLEMS,
  ENTITIES,
} from '../data/index.ts';
import type {
  GraphNode,
  GraphEdge,
  ConceptNode,
  ProblemNode,
  EntityNode,
  DomainId,
  EdgeKind,
} from './schema.ts';

const nodeMap = new Map<string, GraphNode>(ALL_NODES.map((n) => [n.id, n]));

export function getNodeById(id: string | null | undefined): GraphNode | undefined {
  if (!id) return undefined;
  return nodeMap.get(id);
}

export interface DirectedRelation {
  edge: GraphEdge;
  direction: 'outgoing' | 'incoming';
  other: GraphNode;
  relationLabel: string;
}

export function getNodeRelations(nodeId: string): DirectedRelation[] {
  const results: DirectedRelation[] = [];

  for (const edge of ALL_EDGES) {
    if (edge.from === nodeId) {
      const other = nodeMap.get(edge.to);
      if (other) {
        results.push({
          edge,
          direction: 'outgoing',
          other,
          relationLabel: edge.kind,
        });
      }
    } else if (edge.to === nodeId) {
      const other = nodeMap.get(edge.from);
      if (other) {
        results.push({
          edge,
          direction: 'incoming',
          other,
          relationLabel: edge.kind,
        });
      }
    }
  }

  return results;
}

export function matchesFilters(
  node: GraphNode,
  domainFilter: DomainId | 'all',
  query: string,
  beyondVibeOnly: boolean,
): boolean {
  if (domainFilter !== 'all' && !node.domains.includes(domainFilter)) {
    return false;
  }

  if (beyondVibeOnly && !node.beyondVibeCoding) {
    return false;
  }

  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const haystack = [
    node.title,
    node.shortLabel,
    node.summary,
    node.id,
    ...node.domains,
    node.kind === 'concept' ? node.sweAnalog : '',
    node.kind === 'problem' ? node.whyHard : '',
    node.kind === 'entity' ? node.whatItIs : '',
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(trimmed);
}

export interface ConceptTelemetry {
  openProblemCount: number;
  entityCount: number;
  upstreamIds: string[];
  downstreamIds: string[];
}

export function getConceptTelemetry(conceptId: string): ConceptTelemetry {
  const relations = getNodeRelations(conceptId);
  let openProblemCount = 0;
  let entityCount = 0;
  const upstreamIds: string[] = [];
  const downstreamIds: string[] = [];

  for (const rel of relations) {
    if (
      rel.other.kind === 'problem' &&
      (rel.other.status === 'unsolved' || rel.other.status === 'active-frontier')
    ) {
      openProblemCount++;
    }
    if (rel.other.kind === 'entity' && rel.edge.kind === 'implements') {
      entityCount++;
    }
    if (rel.edge.kind === 'depends_on' && rel.direction === 'outgoing') {
      upstreamIds.push(rel.other.id);
    }
    if (rel.edge.kind === 'depends_on' && rel.direction === 'incoming') {
      downstreamIds.push(rel.other.id);
    }
  }

  return { openProblemCount, entityCount, upstreamIds, downstreamIds };
}

export interface ProblemCoverage {
  targetingEntities: EntityNode[];
  exposingEntities: EntityNode[];
  relatedConcepts: ConceptNode[];
}

export function getProblemCoverage(problemId: string): ProblemCoverage {
  const relations = getNodeRelations(problemId);
  const targetingEntities: EntityNode[] = [];
  const exposingEntities: EntityNode[] = [];
  const relatedConcepts: ConceptNode[] = [];

  for (const rel of relations) {
    if (rel.other.kind === 'entity' && rel.edge.kind === 'targets') {
      targetingEntities.push(rel.other);
    } else if (rel.other.kind === 'entity' && rel.edge.kind === 'exposes') {
      exposingEntities.push(rel.other);
    } else if (rel.other.kind === 'concept' && rel.edge.kind === 'breaks_at') {
      relatedConcepts.push(rel.other);
    }
  }

  return { targetingEntities, exposingEntities, relatedConcepts };
}

export interface EntityConnections {
  implementsConcepts: ConceptNode[];
  targetsProblems: ProblemNode[];
  exposesProblems: ProblemNode[];
  peerEntities: { entity: EntityNode; kind: EdgeKind }[];
}

export function getEntityConnections(entityId: string): EntityConnections {
  const relations = getNodeRelations(entityId);
  const implementsConcepts: ConceptNode[] = [];
  const targetsProblems: ProblemNode[] = [];
  const exposesProblems: ProblemNode[] = [];
  const peerEntities: { entity: EntityNode; kind: EdgeKind }[] = [];

  for (const rel of relations) {
    if (rel.other.kind === 'concept' && rel.edge.kind === 'implements') {
      implementsConcepts.push(rel.other);
    } else if (rel.other.kind === 'problem' && rel.edge.kind === 'targets') {
      targetsProblems.push(rel.other);
    } else if (rel.other.kind === 'problem' && rel.edge.kind === 'exposes') {
      exposesProblems.push(rel.other);
    } else if (
      rel.other.kind === 'entity' &&
      (rel.edge.kind === 'integrates_with' || rel.edge.kind === 'competes_with')
    ) {
      peerEntities.push({ entity: rel.other, kind: rel.edge.kind });
    }
  }

  return { implementsConcepts, targetsProblems, exposesProblems, peerEntities };
}

export function getSecondHopNeighbors(centerId: string): {
  node: GraphNode;
  via: GraphNode;
  edge: GraphEdge;
}[] {
  const direct = getNodeRelations(centerId);
  const directIds = new Set<string>([centerId, ...direct.map((r) => r.other.id)]);
  const seen = new Set<string>();
  const secondHop: { node: GraphNode; via: GraphNode; edge: GraphEdge }[] = [];

  for (const rel of direct) {
    const hop2Rels = getNodeRelations(rel.other.id);
    for (const h2 of hop2Rels) {
      if (!directIds.has(h2.other.id) && !seen.has(h2.other.id)) {
        seen.add(h2.other.id);
        secondHop.push({ node: h2.other, via: rel.other, edge: h2.edge });
      }
    }
  }

  return secondHop;
}

export const GRAPH_STATS = {
  concepts: CONCEPTS.length,
  problems: PROBLEMS.length,
  entities: ENTITIES.length,
  edges: ALL_EDGES.length,
  unsolvedProblems: PROBLEMS.filter((p) => p.status === 'unsolved').length,
};
