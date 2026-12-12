import { CONCEPTS } from './concepts.ts';
import { PROBLEMS } from './problems.ts';
import { ENTITIES } from './entities.ts';
import { EDGES } from './edges.ts';
import type { GraphNode, GraphEdge } from '../graph/schema.ts';

export const ALL_NODES: GraphNode[] = [...CONCEPTS, ...PROBLEMS, ...ENTITIES];
export const ALL_EDGES: GraphEdge[] = EDGES;

export { CONCEPTS, PROBLEMS, ENTITIES, EDGES };
