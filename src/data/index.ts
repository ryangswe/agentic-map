import { CONCEPTS } from './concepts.ts';
import { PROBLEMS } from './problems.ts';
import { ENTITIES } from './entities.ts';
import { EDGES } from './edges.ts';
import { TOURS } from './tours.ts';
import type { GraphNode, GraphEdge } from '../graph/schema.ts';
import type { Tour } from '../graph/tourSchema.ts';

export const ALL_NODES: GraphNode[] = [...CONCEPTS, ...PROBLEMS, ...ENTITIES];
export const ALL_EDGES: GraphEdge[] = EDGES;
export const ALL_TOURS: Tour[] = TOURS;

export { CONCEPTS, PROBLEMS, ENTITIES, EDGES, TOURS };
