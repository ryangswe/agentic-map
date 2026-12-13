import { EDGE_META, STRATA } from './schema.ts';
import type { GraphEdge, GraphNode, PlaneId } from './schema.ts';
import type { CompactedGroup, PlaneGroupId, PlaneProjection, RelationBadge } from './compaction.ts';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PositionedNode {
  node: GraphNode;
  groupId: PlaneGroupId;
  rect: Rect;
  isAnchor: boolean;
  relationBadges: RelationBadge[];
}

export interface PositionedGroup {
  id: PlaneGroupId;
  label: string;
  subtitle: string;
  order: number;
  indexLabel?: string;
  rect: Rect;
  visibleCount: number;
  totalCount: number;
  collapsedCount: number;
  isCollapsed?: boolean;
  isManuallyCollapsed?: boolean;
}

export interface RoutedEdge {
  edge: GraphEdge;
  path: string;
  labelX: number;
  labelY: number;
  label: string;
  tone: 'neutral' | 'positive' | 'danger' | 'accent';
  dashed: boolean;
  sourceId: string;
  targetId: string;
}

export interface PlaneLayout {
  width: number;
  height: number;
  groups: PositionedGroup[];
  nodes: PositionedNode[];
  edges: RoutedEdge[];
  contentBounds: Rect;
}

export interface ViewportInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface ViewportTransform {
  x: number;
  y: number;
  scale: number;
}

export interface FocusTransformOptions {
  minScale?: number;
  maxScale?: number;
  preferredScale?: number;
  padding?: number;
}

interface Point {
  x: number;
  y: number;
}

const CANVAS_PAD_X = 48;
const CANVAS_PAD_Y = 48;

const CARD_WIDTH = 212;
const CARD_BASE_HEIGHT = 76;
const CARD_BADGE_HEIGHT = 102;
const CARD_EXTRA_BADGE_HEIGHT = 22;

const GROUP_HEADER_HEIGHT = 54;
const GROUP_PAD_BOTTOM = 20;

const FOUNDATIONS_PAD_X = 18;
const FOUNDATIONS_CARD_GAP_Y = 20;
const FOUNDATIONS_COL_GUTTER = 56;

const QUADRANT_PAD_X = 20;
const QUADRANT_CARD_GAP_X = 24;
const QUADRANT_CARD_GAP_Y = 22;
const QUADRANT_GUTTER_X = 68;
const QUADRANT_GUTTER_Y = 68;

const COMPACT_PAD_X = 20;
const COMPACT_CARD_GAP_X = 24;
const COMPACT_CARD_GAP_Y = 20;
const COMPACT_GROUP_GAP_X = 64;
const COMPACT_GROUP_GAP_Y = 56;
const COMPACT_MAX_PER_ROW = 3;

const STRATA_BY_ID = new Map(STRATA.map((s) => [s.id, s]));

export function rectsOverlap(a: Rect, b: Rect, padding = 0): boolean {
  return !(
    a.x + a.width + padding <= b.x ||
    b.x + b.width + padding <= a.x ||
    a.y + a.height + padding <= b.y ||
    b.y + b.height + padding <= a.y
  );
}

function getGroupIndexLabel(plane: PlaneId, group: CompactedGroup): string {
  if (plane === 'foundations') {
    const stratum = STRATA_BY_ID.get(group.id as (typeof STRATA)[number]['id']);
    if (stratum) {
      return `0${stratum.order} · ${stratum.shortLabel.toUpperCase()}`;
    }
  }
  return `0${group.order}`;
}

function getCardHeight(projection: PlaneProjection, relationBadges: RelationBadge[]): number {
  if (projection.mode === 'compacted' && relationBadges.length > 0) {
    return CARD_BADGE_HEIGHT + Math.max(0, relationBadges.length - 1) * CARD_EXTRA_BADGE_HEIGHT;
  }
  return CARD_BASE_HEIGHT;
}

function measureGroupColumnLayout(
  group: CompactedGroup,
  projection: PlaneProjection,
  cols: number,
  padX: number,
  gapX: number,
  gapY: number,
): {
  width: number;
  naturalHeight: number;
  cols: number;
  rowHeights: number[];
  cardHeights: number[];
} {
  const cardHeights = group.nodes.map((node) => {
    const badges = projection.relationToAnchorByNodeId.get(node.id) ?? [];
    return getCardHeight(projection, badges);
  });

  const numRows = Math.ceil(group.nodes.length / cols);
  const rowHeights: number[] = [];
  for (let r = 0; r < numRows; r++) {
    let maxH = CARD_BASE_HEIGHT;
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (idx < cardHeights.length && cardHeights[idx] > maxH) {
        maxH = cardHeights[idx];
      }
    }
    rowHeights.push(maxH);
  }

  const innerHeight =
    rowHeights.reduce((sum, h) => sum + h, 0) + Math.max(0, numRows - 1) * gapY;
  const naturalHeight = GROUP_HEADER_HEIGHT + innerHeight + GROUP_PAD_BOTTOM;
  const width = padX * 2 + cols * CARD_WIDTH + Math.max(0, cols - 1) * gapX;

  return { width, naturalHeight, cols, rowHeights, cardHeights };
}

function placeGroupAndNodes(
  plane: PlaneId,
  group: CompactedGroup,
  projection: PlaneProjection,
  groupX: number,
  groupY: number,
  groupWidth: number,
  groupHeight: number,
  cols: number,
  padX: number,
  gapX: number,
  gapY: number,
  rowHeights: number[],
  cardHeights: number[],
  groupsOut: PositionedGroup[],
  nodesOut: PositionedNode[],
): void {
  groupsOut.push({
    id: group.id,
    label: group.label,
    subtitle: group.subtitle,
    order: group.order,
    indexLabel: getGroupIndexLabel(plane, group),
    rect: { x: groupX, y: groupY, width: groupWidth, height: groupHeight },
    visibleCount: group.nodes.length,
    totalCount: group.totalInGroup,
    collapsedCount: group.collapsedCount,
  });

  const rowTopOffsets: number[] = [];
  let cursorY = groupY + GROUP_HEADER_HEIGHT;
  for (let r = 0; r < rowHeights.length; r++) {
    rowTopOffsets.push(cursorY);
    cursorY += rowHeights[r] + gapY;
  }

  group.nodes.forEach((node, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const nx = groupX + padX + col * (CARD_WIDTH + gapX);
    const ny = rowTopOffsets[row];
    const badges = projection.relationToAnchorByNodeId.get(node.id) ?? [];

    nodesOut.push({
      node,
      groupId: group.id,
      rect: {
        x: nx,
        y: ny,
        width: CARD_WIDTH,
        height: cardHeights[idx],
      },
      isAnchor: projection.anchor?.id === node.id,
      relationBadges: badges,
    });
  });
}

function pointInRect(p: Point, r: Rect, pad: number): boolean {
  return (
    p.x >= r.x - pad &&
    p.x <= r.x + r.width + pad &&
    p.y >= r.y - pad &&
    p.y <= r.y + r.height + pad
  );
}

function segmentIntersectsRect(a: Point, b: Point, r: Rect, pad = 7): boolean {
  const minX = r.x - pad;
  const maxX = r.x + r.width + pad;
  const minY = r.y - pad;
  const maxY = r.y + r.height + pad;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let t0 = 0;
  let t1 = 1;

  const checks: [number, number][] = [
    [-dx, a.x - minX],
    [dx, maxX - a.x],
    [-dy, a.y - minY],
    [dy, maxY - a.y],
  ];

  for (const [p, q] of checks) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

function evaluateCubic(p0: Point, c1: Point, c2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * c1.x + 3 * u * tt * c2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * c1.y + 3 * u * tt * c2.y + ttt * p3.y,
  };
}

function isCubicClear(
  p0: Point,
  c1: Point,
  c2: Point,
  p3: Point,
  obstacles: Rect[],
  pad = 7,
): boolean {
  const steps = 20;
  let prev = evaluateCubic(p0, c1, c2, p3, 0.04);
  for (let i = 1; i <= steps; i++) {
    const t = 0.04 + (0.92 * i) / steps;
    const curr = evaluateCubic(p0, c1, c2, p3, t);
    for (const obs of obstacles) {
      if (pointInRect(curr, obs, pad) || segmentIntersectsRect(prev, curr, obs, pad)) {
        return false;
      }
    }
    prev = curr;
  }
  return true;
}

function dedupePolyline(points: Point[]): Point[] {
  const result: Point[] = [];
  for (const pt of points) {
    const prev = result[result.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.5) {
      result.push(pt);
    }
  }
  return result;
}

function isPolylineClear(points: Point[], obstacles: Rect[], pad = 7): boolean {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    for (const obs of obstacles) {
      if (segmentIntersectsRect(a, b, obs, pad)) {
        return false;
      }
    }
  }
  return true;
}

function polylineLength(points: Point[]): number {
  let len = 0;
  for (let i = 0; i < points.length - 1; i++) {
    len += Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
  }
  return len;
}

function polylineMidpoint(points: Point[]): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  let longestIdx = 0;
  let longestLen = -1;
  for (let i = 0; i < points.length - 1; i++) {
    const d = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    if (d > longestLen) {
      longestLen = d;
      longestIdx = i;
    }
  }
  const a = points[longestIdx];
  const b = points[longestIdx + 1];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function polylineToRoundedSvgPath(rawPoints: Point[], cornerRadius = 14): string {
  const points = dedupePolyline(rawPoints);
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  const parts: string[] = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    if (len1 < 0.5 || len2 < 0.5) continue;

    const r = Math.min(cornerRadius, len1 / 2, len2 / 2);
    const enterX = curr.x - (v1x / len1) * r;
    const enterY = curr.y - (v1y / len1) * r;
    const exitX = curr.x + (v2x / len2) * r;
    const exitY = curr.y + (v2y / len2) * r;

    parts.push(`L ${enterX.toFixed(1)} ${enterY.toFixed(1)}`);
    parts.push(`Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${exitX.toFixed(1)} ${exitY.toFixed(1)}`);
  }

  const last = points[points.length - 1];
  parts.push(`L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`);
  return parts.join(' ');
}

function collectCorridorLines(
  groups: PositionedGroup[],
  nodes: PositionedNode[],
): {
  globalCorridorXs: number[];
  globalCorridorYs: number[];
  localCorridorXsByGroup: Map<PlaneGroupId, number[]>;
  localCorridorYsByGroup: Map<PlaneGroupId, number[]>;
  minTop: number;
  maxBottom: number;
} {
  const globalXSet = new Set<number>();
  const globalYSet = new Set<number>();
  const localCorridorXsByGroup = new Map<PlaneGroupId, number[]>();
  const localCorridorYsByGroup = new Map<PlaneGroupId, number[]>();

  let minTop = Infinity;
  let maxBottom = -Infinity;
  let minLeft = Infinity;
  let maxRight = -Infinity;

  for (const g of groups) {
    minTop = Math.min(minTop, g.rect.y);
    maxBottom = Math.max(maxBottom, g.rect.y + g.rect.height);
    minLeft = Math.min(minLeft, g.rect.x);
    maxRight = Math.max(maxRight, g.rect.x + g.rect.width);
  }

  if (!Number.isFinite(minTop)) {
    return {
      globalCorridorXs: [],
      globalCorridorYs: [],
      localCorridorXsByGroup,
      localCorridorYsByGroup,
      minTop: 0,
      maxBottom: 0,
    };
  }

  // Strictly distinct inter-group gutters (e.g. 56px column gutters or 68px quadrant corridors)
  const uniqueLefts = [...new Set(groups.map((g) => g.rect.x))].sort((a, b) => a - b);
  for (let i = 0; i < uniqueLefts.length - 1; i++) {
    const colRight = Math.max(
      ...groups.filter((g) => g.rect.x === uniqueLefts[i]).map((g) => g.rect.x + g.rect.width),
    );
    const nextLeft = uniqueLefts[i + 1];
    if (nextLeft > colRight + 16) {
      globalXSet.add((colRight + nextLeft) / 2);
    }
  }

  const uniqueTops = [...new Set(groups.map((g) => g.rect.y))].sort((a, b) => a - b);
  for (let i = 0; i < uniqueTops.length - 1; i++) {
    const rowBottom = Math.max(
      ...groups.filter((g) => g.rect.y === uniqueTops[i]).map((g) => g.rect.y + g.rect.height),
    );
    const nextTop = uniqueTops[i + 1];
    if (nextTop > rowBottom + 16) {
      globalYSet.add((rowBottom + nextTop) / 2);
    }
  }

  // Local intra-group gaps (only used inside the same group or same horizontal row)
  for (const g of groups) {
    const gNodes = nodes.filter((n) => n.groupId === g.id);
    const lx: number[] = [];
    const ly: number[] = [];

    const colXs = [...new Set(gNodes.map((n) => n.rect.x))].sort((a, b) => a - b);
    for (let i = 0; i < colXs.length - 1; i++) {
      lx.push(colXs[i] + CARD_WIDTH + (colXs[i + 1] - (colXs[i] + CARD_WIDTH)) / 2);
    }

    const rowTops = [...new Set(gNodes.map((n) => n.rect.y))].sort((a, b) => a - b);
    for (let i = 0; i < rowTops.length - 1; i++) {
      const prevMaxBottom = Math.max(
        ...gNodes.filter((n) => n.rect.y === rowTops[i]).map((n) => n.rect.y + n.rect.height),
      );
      if (rowTops[i + 1] > prevMaxBottom + 6) {
        ly.push((prevMaxBottom + rowTops[i + 1]) / 2);
      }
    }

    localCorridorXsByGroup.set(g.id, lx);
    localCorridorYsByGroup.set(g.id, ly);
  }

  globalXSet.add(minLeft - 24);
  globalXSet.add(maxRight + 24);

  return {
    globalCorridorXs: [...globalXSet],
    globalCorridorYs: [...globalYSet],
    localCorridorXsByGroup,
    localCorridorYsByGroup,
    minTop,
    maxBottom,
  };
}

function routeEdges(
  edges: GraphEdge[],
  nodes: PositionedNode[],
  groups: PositionedGroup[],
): { routed: RoutedEdge[]; extraPoints: Point[] } {
  const nodeById = new Map(nodes.map((n) => [n.node.id, n]));
  const groupById = new Map(groups.map((g) => [g.id, g]));
  const {
    globalCorridorXs,
    globalCorridorYs,
    localCorridorXsByGroup,
    localCorridorYsByGroup,
    minTop,
    maxBottom,
  } = collectCorridorLines(groups, nodes);

  const routed: RoutedEdge[] = [];
  const extraPoints: Point[] = [];
  let bottomOuterLane = 0;
  let topOuterLane = 0;

  for (const edge of edges) {
    const src = nodeById.get(edge.from);
    const dst = nodeById.get(edge.to);
    if (!src || !dst) continue;

    const sr = src.rect;
    const dr = dst.rect;
    const sc: Point = { x: sr.x + sr.width / 2, y: sr.y + sr.height / 2 };
    const dc: Point = { x: dr.x + dr.width / 2, y: dr.y + dr.height / 2 };

    const obstacles = nodes
      .filter((n) => n.node.id !== edge.from && n.node.id !== edge.to)
      .map((n) => n.rect);

    const meta = EDGE_META[edge.kind];
    const dashed =
      edge.kind === 'causes' || edge.kind === 'exposes' || edge.kind === 'competes_with';

    let chosenPath = '';
    let labelPt: Point = { x: (sc.x + dc.x) / 2, y: (sc.y + dc.y) / 2 };

    // 1. Direct vertical cubic (same column)
    if (Math.abs(sc.x - dc.x) <= 24) {
      const p0: Point = dc.y >= sc.y
        ? { x: sc.x, y: sr.y + sr.height }
        : { x: sc.x, y: sr.y };
      const p3: Point = dc.y >= sc.y
        ? { x: dc.x, y: dr.y }
        : { x: dc.x, y: dr.y + dr.height };
      const dy = (p3.y - p0.y) * 0.45;
      const c1: Point = { x: p0.x, y: p0.y + dy };
      const c2: Point = { x: p3.x, y: p3.y - dy };
      if (isCubicClear(p0, c1, c2, p3, obstacles)) {
        chosenPath = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
        labelPt = evaluateCubic(p0, c1, c2, p3, 0.5);
      }
    }

    // 2. Direct horizontal cubic (same row / facing edges with true horizontal clearance)
    if (!chosenPath) {
      const goingRight = dc.x >= sc.x;
      const horizGap = goingRight ? dr.x - (sr.x + sr.width) : sr.x - (dr.x + dr.width);
      if (horizGap > 16) {
        const p0: Point = { x: goingRight ? sr.x + sr.width : sr.x, y: sc.y };
        const p3: Point = { x: goingRight ? dr.x : dr.x + dr.width, y: dc.y };
        const dx = (p3.x - p0.x) * 0.45;
        const c1: Point = { x: p0.x + dx, y: p0.y };
        const c2: Point = { x: p3.x - dx, y: p3.y };
        if (isCubicClear(p0, c1, c2, p3, obstacles)) {
          chosenPath = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
          labelPt = evaluateCubic(p0, c1, c2, p3, 0.5);
        }
      }
    }

    // 3. Direct vertical-tangent S-curve (vertically separated)
    if (!chosenPath && Math.abs(sc.y - dc.y) > Math.max(sr.height, dr.height) * 0.85) {
      const goingDown = dc.y >= sc.y;
      const p0: Point = { x: sc.x, y: goingDown ? sr.y + sr.height : sr.y };
      const p3: Point = { x: dc.x, y: goingDown ? dr.y : dr.y + dr.height };
      const dy = (p3.y - p0.y) * 0.45;
      const c1: Point = { x: p0.x, y: p0.y + dy };
      const c2: Point = { x: p3.x, y: p3.y - dy };
      if (isCubicClear(p0, c1, c2, p3, obstacles)) {
        chosenPath = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
        labelPt = evaluateCubic(p0, c1, c2, p3, 0.5);
      }
    }

    // 4. Shortest collision-free corridor rounded orthogonal path
    const srcGroup = groupById.get(src.groupId);
    const dstGroup = groupById.get(dst.groupId);
    const sameGroup = src.groupId === dst.groupId;
    const sameRowGroups =
      srcGroup !== undefined && dstGroup !== undefined && Math.abs(srcGroup.rect.y - dstGroup.rect.y) < 4;

    const usableCorridorXs = [...globalCorridorXs];
    if (sameGroup) {
      usableCorridorXs.push(...(localCorridorXsByGroup.get(src.groupId) ?? []));
    } else if (sameRowGroups) {
      usableCorridorXs.push(
        ...(localCorridorXsByGroup.get(src.groupId) ?? []),
        ...(localCorridorXsByGroup.get(dst.groupId) ?? []),
      );
    }

    const usableCorridorYs = [...globalCorridorYs];
    if (sameGroup || (sameRowGroups && globalCorridorYs.length > 0)) {
      usableCorridorYs.push(...(localCorridorYsByGroup.get(src.groupId) ?? []));
      if (!sameGroup) {
        usableCorridorYs.push(...(localCorridorYsByGroup.get(dst.groupId) ?? []));
      }
    }

    if (!chosenPath) {
      const candidates: Point[][] = [];

      for (const cy of usableCorridorYs) {
        const p0: Point = { x: sc.x, y: cy >= sc.y ? sr.y + sr.height : sr.y };
        const p3: Point = { x: dc.x, y: cy >= dc.y ? dr.y + dr.height : dr.y };
        candidates.push(dedupePolyline([p0, { x: p0.x, y: cy }, { x: p3.x, y: cy }, p3]));
      }

      for (const cx of usableCorridorXs) {
        const p0: Point = { x: cx >= sc.x ? sr.x + sr.width : sr.x, y: sc.y };
        const p3: Point = { x: cx >= dc.x ? dr.x + dr.width : dr.x, y: dc.y };
        candidates.push(dedupePolyline([p0, { x: cx, y: p0.y }, { x: cx, y: p3.y }, p3]));
      }

      for (const cy of usableCorridorYs) {
        for (const cx of usableCorridorXs) {
          const p0: Point = { x: sc.x, y: cy >= sc.y ? sr.y + sr.height : sr.y };
          const p3: Point = { x: cx >= dc.x ? dr.x + dr.width : dr.x, y: dc.y };
          candidates.push(
            dedupePolyline([p0, { x: p0.x, y: cy }, { x: cx, y: cy }, { x: cx, y: p3.y }, p3]),
          );

          const q0: Point = { x: cx >= sc.x ? sr.x + sr.width : sr.x, y: sc.y };
          const q3: Point = { x: dc.x, y: cy >= dc.y ? dr.y + dr.height : dr.y };
          candidates.push(
            dedupePolyline([q0, { x: cx, y: q0.y }, { x: cx, y: cy }, { x: q3.x, y: cy }, q3]),
          );
        }
      }

      let bestPolyline: Point[] | null = null;
      let bestLength = Infinity;
      for (const poly of candidates) {
        if (poly.length >= 2 && isPolylineClear(poly, obstacles)) {
          const len = polylineLength(poly);
          if (len < bestLength) {
            bestLength = len;
            bestPolyline = poly;
          }
        }
      }

      if (bestPolyline) {
        chosenPath = polylineToRoundedSvgPath(bestPolyline);
        labelPt = polylineMidpoint(bestPolyline);
        extraPoints.push(...bestPolyline);
      }
    }

    // 5. Outer top/bottom perimeter corridor fallback (staggered lanes for parallel spans)
    if (!chosenPath) {
      const topLaneY = minTop - 28 - topOuterLane * 18;
      const bottomLaneY = maxBottom + 28 + bottomOuterLane * 18;
      const preferTop =
        sc.y - minTop + (dc.y - minTop) < maxBottom - sc.y + (maxBottom - dc.y);

      const laneOrder: { laneY: number; isTop: boolean }[] = preferTop
        ? [
            { laneY: topLaneY, isTop: true },
            { laneY: bottomLaneY, isTop: false },
          ]
        : [
            { laneY: bottomLaneY, isTop: false },
            { laneY: topLaneY, isTop: true },
          ];

      let bestOuter: Point[] | null = null;
      let bestOuterLen = Infinity;
      let usedTop = false;

      for (const { laneY, isTop } of laneOrder) {
        const outerCandidates: Point[][] = [];

        // Exit vertical -> lane -> enter vertical
        outerCandidates.push(
          dedupePolyline([
            { x: sc.x, y: isTop ? sr.y : sr.y + sr.height },
            { x: sc.x, y: laneY },
            { x: dc.x, y: laneY },
            { x: dc.x, y: isTop ? dr.y : dr.y + dr.height },
          ]),
        );

        // Exit vertical -> lane -> global corridor -> enter horizontal
        for (const cxDst of globalCorridorXs) {
          outerCandidates.push(
            dedupePolyline([
              { x: sc.x, y: isTop ? sr.y : sr.y + sr.height },
              { x: sc.x, y: laneY },
              { x: cxDst, y: laneY },
              { x: cxDst, y: dc.y },
              { x: cxDst >= dc.x ? dr.x + dr.width : dr.x, y: dc.y },
            ]),
          );
        }

        // Exit horizontal -> global corridor -> lane -> enter vertical or horizontal
        for (const cxSrc of globalCorridorXs) {
          const p0: Point = { x: cxSrc >= sc.x ? sr.x + sr.width : sr.x, y: sc.y };
          outerCandidates.push(
            dedupePolyline([
              p0,
              { x: cxSrc, y: p0.y },
              { x: cxSrc, y: laneY },
              { x: dc.x, y: laneY },
              { x: dc.x, y: isTop ? dr.y : dr.y + dr.height },
            ]),
          );

          for (const cxDst of globalCorridorXs) {
            outerCandidates.push(
              dedupePolyline([
                p0,
                { x: cxSrc, y: p0.y },
                { x: cxSrc, y: laneY },
                { x: cxDst, y: laneY },
                { x: cxDst, y: dc.y },
                { x: cxDst >= dc.x ? dr.x + dr.width : dr.x, y: dc.y },
              ]),
            );
          }
        }

        for (const poly of outerCandidates) {
          if (poly.length >= 2 && isPolylineClear(poly, obstacles)) {
            const len = polylineLength(poly);
            if (len < bestOuterLen) {
              bestOuterLen = len;
              bestOuter = poly;
              usedTop = isTop;
            }
          }
        }

        if (bestOuter) break;
      }

      if (bestOuter) {
        if (usedTop) {
          topOuterLane += 1;
        } else {
          bottomOuterLane += 1;
        }
      }

      const finalPoly =
        bestOuter ??
        dedupePolyline([
          { x: sc.x, y: sr.y + sr.height },
          { x: sc.x, y: bottomLaneY },
          { x: dc.x, y: bottomLaneY },
          { x: dc.x, y: dr.y + dr.height },
        ]);

      chosenPath = polylineToRoundedSvgPath(finalPoly);
      labelPt = polylineMidpoint(finalPoly);
      extraPoints.push(...finalPoly);
    }

    routed.push({
      edge,
      path: chosenPath,
      labelX: labelPt.x,
      labelY: labelPt.y,
      label: meta.label,
      tone: meta.tone,
      dashed,
      sourceId: edge.from,
      targetId: edge.to,
    });
  }

  return { routed, extraPoints };
}

function placeCollapsedBars(
  plane: PlaneId,
  collapsed: CompactedGroup[],
  startY: number,
  minSpanWidth: number,
  groupsOut: PositionedGroup[],
): void {
  if (collapsed.length === 0) return;

  const barWidth = 248;
  const barHeight = 40;
  const barGapX = 16;
  const barGapY = 12;
  const barsPerRow = Math.min(3, Math.max(1, collapsed.length));
  const barRows: CompactedGroup[][] = [];
  for (let i = 0; i < collapsed.length; i += barsPerRow) {
    barRows.push(collapsed.slice(i, i + barsPerRow));
  }

  let barY = startY;
  const spanWidth = Math.max(
    minSpanWidth,
    barsPerRow * barWidth + Math.max(0, barsPerRow - 1) * barGapX,
  );

  for (const bRow of barRows) {
    const bRowWidth = bRow.length * barWidth + Math.max(0, bRow.length - 1) * barGapX;
    let barX = CANVAS_PAD_X + (spanWidth - bRowWidth) / 2;
    for (const cg of bRow) {
      groupsOut.push({
        id: cg.id,
        label: cg.label,
        subtitle: cg.subtitle,
        order: cg.order,
        indexLabel: getGroupIndexLabel(plane, cg),
        rect: { x: barX, y: barY, width: barWidth, height: barHeight },
        visibleCount: 0,
        totalCount: cg.totalInGroup,
        collapsedCount: cg.collapsedCount,
        isCollapsed: true,
        isManuallyCollapsed: cg.isManuallyCollapsed,
      });
      barX += barWidth + barGapX;
    }
    barY += barHeight + barGapY;
  }
}

export function layoutPlane(projection: PlaneProjection): PlaneLayout {
  if (
    projection.isEmptyCompacted ||
    (projection.expandedGroups.length === 0 && projection.collapsedGroups.length === 0)
  ) {
    return {
      width: 720,
      height: 420,
      groups: [],
      nodes: [],
      edges: [],
      contentBounds: { x: 0, y: 0, width: 720, height: 420 },
    };
  }

  const groups: PositionedGroup[] = [];
  const nodes: PositionedNode[] = [];

  if (projection.expandedGroups.length === 0) {
    placeCollapsedBars(projection.plane, projection.collapsedGroups, CANVAS_PAD_Y, 0, groups);
  } else if (projection.mode === 'compacted') {
    const expanded = projection.expandedGroups;
    const rows: CompactedGroup[][] = [];
    for (let i = 0; i < expanded.length; i += COMPACT_MAX_PER_ROW) {
      rows.push(expanded.slice(i, i + COMPACT_MAX_PER_ROW));
    }

    const measured = new Map<
      PlaneGroupId,
      ReturnType<typeof measureGroupColumnLayout>
    >();
    for (const g of expanded) {
      const cols = g.nodes.length >= 4 ? 2 : 1;
      measured.set(
        g.id,
        measureGroupColumnLayout(
          g,
          projection,
          cols,
          COMPACT_PAD_X,
          COMPACT_CARD_GAP_X,
          COMPACT_CARD_GAP_Y,
        ),
      );
    }

    const rowTotalWidths = rows.map((row) => {
      const widths = row.reduce((sum, g) => sum + measured.get(g.id)!.width, 0);
      return widths + Math.max(0, row.length - 1) * COMPACT_GROUP_GAP_X;
    });
    const maxRowWidth = Math.max(...rowTotalWidths);

    let cursorY = CANVAS_PAD_Y;
    rows.forEach((row, rIdx) => {
      const rowHeight = Math.max(...row.map((g) => measured.get(g.id)!.naturalHeight));
      const rowTotalW = rowTotalWidths[rIdx];
      let cursorX = CANVAS_PAD_X + (maxRowWidth - rowTotalW) / 2;

      for (const g of row) {
        const m = measured.get(g.id)!;
        placeGroupAndNodes(
          projection.plane,
          g,
          projection,
          cursorX,
          cursorY,
          m.width,
          rowHeight,
          m.cols,
          COMPACT_PAD_X,
          COMPACT_CARD_GAP_X,
          COMPACT_CARD_GAP_Y,
          m.rowHeights,
          m.cardHeights,
          groups,
          nodes,
        );
        cursorX += m.width + COMPACT_GROUP_GAP_X;
      }

      cursorY += rowHeight + COMPACT_GROUP_GAP_Y;
    });

    placeCollapsedBars(
      projection.plane,
      projection.collapsedGroups,
      cursorY - COMPACT_GROUP_GAP_Y + 24,
      maxRowWidth,
      groups,
    );
  } else if (projection.plane === 'foundations') {
    const columns = projection.expandedGroups;
    const measured = columns.map((g) =>
      measureGroupColumnLayout(
        g,
        projection,
        1,
        FOUNDATIONS_PAD_X,
        0,
        FOUNDATIONS_CARD_GAP_Y,
      ),
    );
    const unifiedHeight = Math.max(...measured.map((m) => m.naturalHeight));

    let cursorX = CANVAS_PAD_X;
    columns.forEach((g, idx) => {
      const m = measured[idx];
      placeGroupAndNodes(
        projection.plane,
        g,
        projection,
        cursorX,
        CANVAS_PAD_Y,
        m.width,
        unifiedHeight,
        1,
        FOUNDATIONS_PAD_X,
        0,
        FOUNDATIONS_CARD_GAP_Y,
        m.rowHeights,
        m.cardHeights,
        groups,
        nodes,
      );
      cursorX += m.width + FOUNDATIONS_COL_GUTTER;
    });

    const expandedSpanWidth = Math.max(0, cursorX - FOUNDATIONS_COL_GUTTER - CANVAS_PAD_X);
    placeCollapsedBars(
      projection.plane,
      projection.collapsedGroups,
      CANVAS_PAD_Y + unifiedHeight + 24,
      expandedSpanWidth,
      groups,
    );
  } else {
    // 2x2 spatial quadrant grid for Problems & Ecosystem
    const quadrants = projection.expandedGroups;
    const rows: CompactedGroup[][] = [quadrants.slice(0, 2), quadrants.slice(2, 4)].filter(
      (r) => r.length > 0,
    );

    const measured = new Map<
      PlaneGroupId,
      ReturnType<typeof measureGroupColumnLayout>
    >();
    for (const g of quadrants) {
      measured.set(
        g.id,
        measureGroupColumnLayout(
          g,
          projection,
          2,
          QUADRANT_PAD_X,
          QUADRANT_CARD_GAP_X,
          QUADRANT_CARD_GAP_Y,
        ),
      );
    }

    let cursorY = CANVAS_PAD_Y;
    let maxRowWidth = 0;
    for (const row of rows) {
      const rowHeight = Math.max(...row.map((g) => measured.get(g.id)!.naturalHeight));
      let cursorX = CANVAS_PAD_X;
      for (const g of row) {
        const m = measured.get(g.id)!;
        placeGroupAndNodes(
          projection.plane,
          g,
          projection,
          cursorX,
          cursorY,
          m.width,
          rowHeight,
          2,
          QUADRANT_PAD_X,
          QUADRANT_CARD_GAP_X,
          QUADRANT_CARD_GAP_Y,
          m.rowHeights,
          m.cardHeights,
          groups,
          nodes,
        );
        cursorX += m.width + QUADRANT_GUTTER_X;
      }
      maxRowWidth = Math.max(maxRowWidth, cursorX - QUADRANT_GUTTER_X - CANVAS_PAD_X);
      cursorY += rowHeight + QUADRANT_GUTTER_Y;
    }

    placeCollapsedBars(
      projection.plane,
      projection.collapsedGroups,
      cursorY - QUADRANT_GUTTER_Y + 24,
      maxRowWidth,
      groups,
    );
  }

  const { routed, extraPoints } = routeEdges(projection.edges, nodes, groups);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const g of groups) {
    minX = Math.min(minX, g.rect.x);
    minY = Math.min(minY, g.rect.y);
    maxX = Math.max(maxX, g.rect.x + g.rect.width);
    maxY = Math.max(maxY, g.rect.y + g.rect.height);
  }
  for (const pt of extraPoints) {
    minX = Math.min(minX, pt.x);
    minY = Math.min(minY, pt.y);
    maxX = Math.max(maxX, pt.x);
    maxY = Math.max(maxY, pt.y);
  }

  const contentBounds: Rect = {
    x: minX,
    y: minY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };

  const width = Math.ceil(Math.max(maxX + CANVAS_PAD_X, contentBounds.width + CANVAS_PAD_X * 2));
  const height = Math.ceil(Math.max(maxY + CANVAS_PAD_Y, contentBounds.height + CANVAS_PAD_Y * 2));

  return {
    width,
    height,
    groups,
    nodes,
    edges: routed,
    contentBounds,
  };
}

export function computeFitTransform(
  contentBounds: Rect,
  viewportWidth: number,
  viewportHeight: number,
  insets: ViewportInsets = {},
  minScale = 0.25,
  maxScale = 1.15,
): ViewportTransform {
  const top = insets.top ?? 24;
  const right = insets.right ?? 24;
  const bottom = insets.bottom ?? 24;
  const left = insets.left ?? 24;

  const availWidth = Math.max(120, viewportWidth - left - right);
  const availHeight = Math.max(120, viewportHeight - top - bottom);

  const safeW = Math.max(1, contentBounds.width);
  const safeH = Math.max(1, contentBounds.height);

  const safeMinScale = Math.max(0.05, minScale);
  const safeMaxScale = Math.max(safeMinScale, maxScale);

  const rawScale = Math.min(availWidth / safeW, availHeight / safeH);
  const scale = Math.min(safeMaxScale, Math.max(safeMinScale, rawScale));

  const scaledW = safeW * scale;
  const scaledH = safeH * scale;

  const x = left + (availWidth - scaledW) / 2 - contentBounds.x * scale;
  const y = top + (availHeight - scaledH) / 2 - contentBounds.y * scale;

  return { x, y, scale };
}

export function computeFocusTransform(
  layout: PlaneLayout,
  targetNodeIds: readonly string[],
  viewportWidth: number,
  viewportHeight: number,
  insets: ViewportInsets = {},
  options?: FocusTransformOptions,
): ViewportTransform {
  const targetSet = new Set(targetNodeIds);
  const targets = layout.nodes.filter((item) => targetSet.has(item.node.id));

  if (targets.length === 0) {
    return computeFitTransform(
      layout.contentBounds,
      viewportWidth,
      viewportHeight,
      insets,
      options?.minScale,
      options?.maxScale,
    );
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const item of targets) {
    minX = Math.min(minX, item.rect.x);
    minY = Math.min(minY, item.rect.y);
    maxX = Math.max(maxX, item.rect.x + item.rect.width);
    maxY = Math.max(maxY, item.rect.y + item.rect.height);
  }

  const padding = options?.padding ?? 56;
  const focusBounds: Rect = {
    x: minX - padding,
    y: minY - padding,
    width: Math.max(1, maxX - minX + padding * 2),
    height: Math.max(1, maxY - minY + padding * 2),
  };

  const minScale = options?.minScale ?? 0.25;
  const upperScale = Math.max(
    minScale,
    Math.min(options?.maxScale ?? 1.8, options?.preferredScale ?? 1.0),
  );

  return computeFitTransform(
    focusBounds,
    viewportWidth,
    viewportHeight,
    insets,
    minScale,
    upperScale,
  );
}
