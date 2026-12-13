import { ALL_EDGES } from '../data/index.ts';
import {
  ECOSYSTEM_GROUPS,
  EDGE_META,
  NODE_KIND_TO_PLANE,
  PLANES,
  PROBLEM_GROUPS,
  STRATA,
} from './schema.ts';
import type {
  EcosystemGroupId,
  GraphEdge,
  GraphNode,
  PlaneId,
  ProblemGroupId,
  StratumId,
} from './schema.ts';
import {
  getIntraPlaneEdges,
  getNodeById,
  getNodeCrossPlaneCounts,
  getNodeRelations,
  getNodesForPlane,
} from './queries.ts';

export type PlaneGroupId = StratumId | ProblemGroupId | EcosystemGroupId;

export interface RelationBadge {
  edge: GraphEdge;
  direction: 'outgoing' | 'incoming';
  label: string;
  tone: 'neutral' | 'positive' | 'danger' | 'accent';
  note?: string;
}

export interface LayerStackEntry {
  plane: PlaneId;
  index: string;
  label: string;
  subtitle: string;
  totalCount: number;
  linkedCount: number;
  isAnchorPlane: boolean;
  statusSummary: string;
  badgeText: string;
}

export interface CompactedGroup {
  id: PlaneGroupId;
  label: string;
  subtitle: string;
  order: number;
  nodes: GraphNode[];
  totalInGroup: number;
  collapsedCount: number;
  isCollapsed: boolean;
  isManuallyCollapsed?: boolean;
}

export interface PlaneProjection {
  plane: PlaneId;
  mode: 'full' | 'same-plane-focus' | 'compacted';
  anchor: GraphNode | null;
  groups: CompactedGroup[];
  expandedGroups: CompactedGroup[];
  collapsedGroups: CompactedGroup[];
  visibleNodeIds: Set<string>;
  highlightedNodeIds: Set<string>;
  dimmedNodeIds: Set<string>;
  edges: GraphEdge[];
  relationToAnchorByNodeId: Map<string, RelationBadge[]>;
  isEmptyCompacted: boolean;
}

interface GroupDef {
  id: PlaneGroupId;
  label: string;
  subtitle: string;
  order: number;
}

const KIND_SYMBOL: Record<GraphNode['kind'], string> = {
  concept: '◆',
  problem: '▲',
  entity: '●',
};

const PLANE_UNIT_LABELS: Record<PlaneId, string> = {
  foundations: 'primitives',
  problems: 'fault lines',
  ecosystem: 'tools',
};

function getDefaultPlaneStatusSummary(plane: PlaneId, totalCount: number): string {
  switch (plane) {
    case 'foundations':
      return 'Durable architectural primitives';
    case 'problems':
      return `${totalCount} open fault lines`;
    case 'ecosystem':
      return `${totalCount} tools & companies`;
  }
}

function getGroupDefinitions(plane: PlaneId): GroupDef[] {
  switch (plane) {
    case 'foundations':
      return [...STRATA]
        .sort((a, b) => a.order - b.order)
        .map((s) => ({
          id: s.id,
          label: s.label,
          subtitle: s.subtitle,
          order: s.order,
        }));
    case 'problems':
      return [...PROBLEM_GROUPS]
        .sort((a, b) => a.order - b.order)
        .map((g) => ({
          id: g.id,
          label: g.label,
          subtitle: g.subtitle,
          order: g.order,
        }));
    case 'ecosystem':
      return [...ECOSYSTEM_GROUPS]
        .sort((a, b) => a.order - b.order)
        .map((g) => ({
          id: g.id,
          label: g.label,
          subtitle: g.subtitle,
          order: g.order,
        }));
  }
}

export function getNodeGroupId(node: GraphNode): PlaneGroupId {
  switch (node.kind) {
    case 'concept':
      return node.stratum;
    case 'problem':
      return node.problemGroup;
    case 'entity':
      return node.ecosystemGroup;
  }
}

/**
 * Returns direct edges between `anchorId` and `nodeId`, expressed from the anchor's perspective
 * (e.g. if `cognition-devin` --exposes--> `trusting-done`, badge has label `'exposes / worsens'`).
 */
export function getAnchorRelationsForNode(
  nodeId: string,
  anchorId: string | null,
): RelationBadge[] {
  if (!anchorId || nodeId === anchorId) return [];
  if (!getNodeById(anchorId) || !getNodeById(nodeId)) return [];

  const badges: RelationBadge[] = [];
  for (const edge of ALL_EDGES) {
    if (edge.from === anchorId && edge.to === nodeId) {
      const meta = EDGE_META[edge.kind];
      badges.push({
        edge,
        direction: 'outgoing',
        label: meta.label,
        tone: meta.tone,
        note: edge.note,
      });
    } else if (edge.to === anchorId && edge.from === nodeId) {
      const meta = EDGE_META[edge.kind];
      badges.push({
        edge,
        direction: 'incoming',
        label: meta.inverseLabel,
        tone: meta.tone,
        note: edge.note,
      });
    }
  }
  return badges;
}

export function getLayerStackSummary(anchorId: string | null): LayerStackEntry[] {
  const anchor = getNodeById(anchorId) ?? null;
  const anchorPlane = anchor ? NODE_KIND_TO_PLANE[anchor.kind] : null;
  const crossPlaneCounts = anchor ? getNodeCrossPlaneCounts(anchor.id) : null;
  const anchorRelations = anchor ? getNodeRelations(anchor.id) : [];

  return [...PLANES]
    .sort((a, b) => a.order - b.order)
    .map((planeMeta) => {
      const planeNodes = getNodesForPlane(planeMeta.id);
      const totalCount = planeNodes.length;
      const defaultSummary = getDefaultPlaneStatusSummary(planeMeta.id, totalCount);

      if (!anchor || !anchorPlane || !crossPlaneCounts) {
        return {
          plane: planeMeta.id,
          index: planeMeta.index,
          label: planeMeta.label,
          subtitle: defaultSummary,
          totalCount,
          linkedCount: 0,
          isAnchorPlane: false,
          statusSummary: defaultSummary,
          badgeText: '',
        };
      }

      const linkedCount = crossPlaneCounts[planeMeta.id];
      const isAnchorPlane = planeMeta.id === anchorPlane;

      if (isAnchorPlane) {
        const peerWord = linkedCount === 1 ? 'peer' : 'peers';
        return {
          plane: planeMeta.id,
          index: planeMeta.index,
          label: planeMeta.label,
          subtitle: defaultSummary,
          totalCount,
          linkedCount,
          isAnchorPlane: true,
          statusSummary: `${KIND_SYMBOL[anchor.kind]} ${anchor.shortLabel} · ${linkedCount} ${peerWord}`,
          badgeText: 'Anchor',
        };
      }

      let statusSummary = `of ${totalCount} ${PLANE_UNIT_LABELS[planeMeta.id]}`;
      if (planeMeta.id === 'problems' || planeMeta.id === 'ecosystem') {
        const planeRels = anchorRelations.filter(
          (rel) => NODE_KIND_TO_PLANE[rel.other.kind] === planeMeta.id,
        );
        const targetsCount = planeRels.filter((rel) => rel.edge.kind === 'targets').length;
        const exposesCount = planeRels.filter((rel) => rel.edge.kind === 'exposes').length;
        if (targetsCount > 0 || exposesCount > 0) {
          const parts: string[] = [];
          if (targetsCount > 0) parts.push(`${targetsCount} targets`);
          if (exposesCount > 0) parts.push(`${exposesCount} exposes`);
          statusSummary = parts.join(' · ');
        }
      }

      return {
        plane: planeMeta.id,
        index: planeMeta.index,
        label: planeMeta.label,
        subtitle: defaultSummary,
        totalCount,
        linkedCount,
        isAnchorPlane: false,
        statusSummary,
        badgeText: `${linkedCount} linked`,
      };
    });
}

export function projectPlane(
  plane: PlaneId,
  anchorId: string | null,
  compactSamePlane = false,
  manuallyCollapsedGroups?: ReadonlySet<PlaneGroupId>,
): PlaneProjection {
  const anchor = getNodeById(anchorId) ?? null;
  const planeNodes = getNodesForPlane(plane);
  const groupDefs = getGroupDefinitions(plane);

  const nodesByGroup = new Map<PlaneGroupId, GraphNode[]>();
  for (const def of groupDefs) {
    nodesByGroup.set(def.id, []);
  }
  for (const node of planeNodes) {
    const gid = getNodeGroupId(node);
    const list = nodesByGroup.get(gid);
    if (list) list.push(node);
  }

  let mode: PlaneProjection['mode'] = 'full';
  const highlightedNodeIds = new Set<string>();
  const dimmedNodeIds = new Set<string>();
  let visibleNodeIds: Set<string>;

  if (!anchor) {
    visibleNodeIds = new Set(planeNodes.map((n) => n.id));
  } else {
    const anchorPlane = NODE_KIND_TO_PLANE[anchor.kind];
    const directOnPlane = new Set<string>(
      getNodeRelations(anchor.id)
        .filter((rel) => NODE_KIND_TO_PLANE[rel.other.kind] === plane)
        .map((rel) => rel.other.id),
    );

    if (anchorPlane === plane) {
      highlightedNodeIds.add(anchor.id);
      for (const peerId of directOnPlane) {
        highlightedNodeIds.add(peerId);
      }

      if (compactSamePlane) {
        mode = 'compacted';
        visibleNodeIds = new Set(highlightedNodeIds);
      } else {
        mode = 'same-plane-focus';
        visibleNodeIds = new Set(planeNodes.map((n) => n.id));
        for (const node of planeNodes) {
          if (!highlightedNodeIds.has(node.id)) {
            dimmedNodeIds.add(node.id);
          }
        }
      }
    } else {
      mode = 'compacted';
      visibleNodeIds = directOnPlane;
      for (const id of directOnPlane) {
        highlightedNodeIds.add(id);
      }
    }
  }

  const isEmptyCompacted = mode === 'compacted' && visibleNodeIds.size === 0;

  const groups: CompactedGroup[] = groupDefs.map((def) => {
    const allInGroup = nodesByGroup.get(def.id) ?? [];
    const matchedNodes = allInGroup.filter((n) => visibleNodeIds.has(n.id));
    const totalInGroup = allInGroup.length;
    const isAutoCollapsed = mode === 'compacted' && matchedNodes.length === 0;
    const isManuallyCollapsed =
      !isAutoCollapsed && Boolean(manuallyCollapsedGroups?.has(def.id));
    const isCollapsed = isAutoCollapsed || isManuallyCollapsed;

    if (isManuallyCollapsed) {
      for (const node of matchedNodes) {
        visibleNodeIds.delete(node.id);
        highlightedNodeIds.delete(node.id);
        dimmedNodeIds.delete(node.id);
      }
    }

    const visibleInGroup = isCollapsed ? [] : matchedNodes;
    const collapsedCount = isManuallyCollapsed
      ? matchedNodes.length
      : totalInGroup - visibleInGroup.length;

    return {
      id: def.id,
      label: def.label,
      subtitle: def.subtitle,
      order: def.order,
      nodes: visibleInGroup,
      totalInGroup,
      collapsedCount,
      isCollapsed,
      isManuallyCollapsed,
    };
  });

  const expandedGroups = groups.filter((g) => !g.isCollapsed);
  const collapsedGroups = groups.filter((g) => g.isCollapsed);
  const edges = getIntraPlaneEdges(plane, visibleNodeIds);

  const relationToAnchorByNodeId = new Map<string, RelationBadge[]>();
  if (anchor) {
    for (const nodeId of visibleNodeIds) {
      if (nodeId === anchor.id) continue;
      const badges = getAnchorRelationsForNode(nodeId, anchor.id);
      if (badges.length > 0) {
        relationToAnchorByNodeId.set(nodeId, badges);
      }
    }
  }

  return {
    plane,
    mode,
    anchor,
    groups,
    expandedGroups,
    collapsedGroups,
    visibleNodeIds,
    highlightedNodeIds,
    dimmedNodeIds,
    edges,
    relationToAnchorByNodeId,
    isEmptyCompacted,
  };
}
