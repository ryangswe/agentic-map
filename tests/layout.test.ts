import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_NODES } from '../src/data/index.ts';
import { PLANES } from '../src/graph/schema.ts';
import { projectPlane } from '../src/graph/compaction.ts';
import {
  computeFitTransform,
  layoutPlane,
  rectsOverlap,
} from '../src/graph/layout.ts';
import type { PlaneLayout, Rect } from '../src/graph/layout.ts';

function isRectInside(inner: Rect, outer: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}

function samplePathPoints(svgPath: string): { x: number; y: number }[] {
  const tokens = svgPath.match(/[MCLQ]|-?\d+(?:\.\d+)?/g) ?? [];
  const pts: { x: number; y: number }[] = [];
  let i = 0;
  let curr = { x: 0, y: 0 };

  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === 'M' || cmd === 'L') {
      const next = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      if (cmd === 'L') {
        for (let s = 1; s <= 8; s++) {
          const t = s / 8;
          pts.push({ x: curr.x + (next.x - curr.x) * t, y: curr.y + (next.y - curr.y) * t });
        }
      } else {
        pts.push(next);
      }
      curr = next;
    } else if (cmd === 'Q') {
      const c = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      const p3 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const u = 1 - t;
        pts.push({
          x: u * u * curr.x + 2 * u * t * c.x + t * t * p3.x,
          y: u * u * curr.y + 2 * u * t * c.y + t * t * p3.y,
        });
      }
      curr = p3;
    } else if (cmd === 'C') {
      const c1 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      const c2 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      const p3 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      for (let s = 1; s <= 16; s++) {
        const t = s / 16;
        const u = 1 - t;
        pts.push({
          x:
            u * u * u * curr.x +
            3 * u * u * t * c1.x +
            3 * u * t * t * c2.x +
            t * t * t * p3.x,
          y:
            u * u * u * curr.y +
            3 * u * u * t * c1.y +
            3 * u * t * t * c2.y +
            t * t * t * p3.y,
        });
      }
      curr = p3;
    }
  }
  return pts;
}

function assertLayoutInvariants(layout: PlaneLayout, context: string): void {
  assert.ok(Number.isFinite(layout.width) && layout.width > 0, `${context}: finite width`);
  assert.ok(Number.isFinite(layout.height) && layout.height > 0, `${context}: finite height`);
  assert.ok(
    Number.isFinite(layout.contentBounds.x) &&
      Number.isFinite(layout.contentBounds.y) &&
      Number.isFinite(layout.contentBounds.width) &&
      Number.isFinite(layout.contentBounds.height),
    `${context}: finite contentBounds`,
  );

  // Zero group-to-group overlaps
  for (let i = 0; i < layout.groups.length; i++) {
    for (let j = i + 1; j < layout.groups.length; j++) {
      assert.equal(
        rectsOverlap(layout.groups[i].rect, layout.groups[j].rect),
        false,
        `${context}: group ${layout.groups[i].id} overlaps ${layout.groups[j].id}`,
      );
    }
  }

  // Zero node-to-node overlaps
  for (let i = 0; i < layout.nodes.length; i++) {
    for (let j = i + 1; j < layout.nodes.length; j++) {
      assert.equal(
        rectsOverlap(layout.nodes[i].rect, layout.nodes[j].rect),
        false,
        `${context}: node ${layout.nodes[i].node.id} overlaps ${layout.nodes[j].node.id}`,
      );
    }
  }

  // Every node strictly inside its parent group
  const groupById = new Map(layout.groups.map((g) => [g.id, g]));
  for (const n of layout.nodes) {
    const parent = groupById.get(n.groupId);
    assert.ok(parent, `${context}: missing parent group ${n.groupId} for ${n.node.id}`);
    assert.equal(
      isRectInside(n.rect, parent.rect),
      true,
      `${context}: node ${n.node.id} outside parent group ${parent.id}`,
    );
  }

  // Every routed edge has valid SVG path, finite coordinates, and avoids non-endpoint cards
  for (const edge of layout.edges) {
    assert.ok(edge.path.startsWith('M '), `${context}: edge ${edge.edge.id} path starts with M`);
    assert.equal(/NaN|Infinity|undefined/.test(edge.path), false, `${context}: finite path`);
    assert.ok(
      Number.isFinite(edge.labelX) && Number.isFinite(edge.labelY),
      `${context}: finite edge label coords for ${edge.edge.id}`,
    );

    const pts = samplePathPoints(edge.path);
    for (const n of layout.nodes) {
      if (n.node.id === edge.sourceId || n.node.id === edge.targetId) continue;
      for (const pt of pts) {
        const insideCard =
          pt.x > n.rect.x &&
          pt.x < n.rect.x + n.rect.width &&
          pt.y > n.rect.y &&
          pt.y < n.rect.y + n.rect.height;
        assert.equal(
          insideCard,
          false,
          `${context}: edge ${edge.edge.id} slices through unrelated node ${n.node.id}`,
        );
      }
    }
  }
}

describe('layout.ts — deterministic spatial geometry & corridor routing', () => {
  it('maintains zero overlaps, strict group containment, and valid edges in full mode on all 3 planes', () => {
    for (const p of PLANES) {
      const proj = projectPlane(p.id, null);
      const layout = layoutPlane(proj);
      assertLayoutInvariants(layout, `full:${p.id}`);
      assert.equal(layout.nodes.length, proj.visibleNodeIds.size);
      assert.equal(layout.edges.length, proj.edges.length);
    }
  });

  it('maintains all geometric invariants across ALL 35 nodes anchored on ALL 3 planes (focus & compacted)', () => {
    for (const anchor of ALL_NODES) {
      for (const p of PLANES) {
        for (const compactSamePlane of [false, true]) {
          const proj = projectPlane(p.id, anchor.id, compactSamePlane);
          const layout = layoutPlane(proj);
          assertLayoutInvariants(
            layout,
            `anchor=${anchor.id},plane=${p.id},compact=${compactSamePlane}`,
          );
          assert.equal(layout.nodes.length, proj.visibleNodeIds.size);
          assert.equal(layout.edges.length, proj.edges.length);
          if (!proj.isEmptyCompacted && proj.mode === 'compacted') {
            const collapsedPositioned = layout.groups.filter((g) => g.isCollapsed);
            assert.equal(collapsedPositioned.length, proj.collapsedGroups.length);
            assert.equal(
              layout.groups.length,
              proj.expandedGroups.length + proj.collapsedGroups.length,
            );
          }
        }
      }
    }
  });

  it('computes finite clamped Fit transforms for desktop, laptop with drawer, and mobile viewports', () => {
    const layouts = PLANES.map((p) => layoutPlane(projectPlane(p.id, null)));
    const viewports = [
      { name: 'desktop-1440', w: 1440, h: 900, insets: { top: 72, right: 24, bottom: 72, left: 24 } },
      {
        name: 'laptop-drawer-1280',
        w: 1280,
        h: 800,
        insets: { top: 72, right: 416, bottom: 72, left: 24 },
      },
      { name: 'mobile-390', w: 390, h: 844, insets: { top: 64, right: 16, bottom: 96, left: 16 } },
    ];

    for (const layout of layouts) {
      for (const vp of viewports) {
        const tf = computeFitTransform(layout.contentBounds, vp.w, vp.h, vp.insets);
        assert.ok(
          Number.isFinite(tf.x) && Number.isFinite(tf.y) && Number.isFinite(tf.scale),
          `${vp.name}: finite transform`,
        );
        assert.ok(
          tf.scale >= 0.25 && tf.scale <= 1.15,
          `${vp.name}: scale ${tf.scale} in [0.25, 1.15]`,
        );

        const availW = Math.max(120, vp.w - vp.insets.left - vp.insets.right);
        const availH = Math.max(120, vp.h - vp.insets.top - vp.insets.bottom);
        const rawScale = Math.min(
          availW / Math.max(1, layout.contentBounds.width),
          availH / Math.max(1, layout.contentBounds.height),
        );

        if (rawScale >= 0.25) {
          const fitLeft = tf.x + layout.contentBounds.x * tf.scale;
          const fitRight = fitLeft + layout.contentBounds.width * tf.scale;
          const fitTop = tf.y + layout.contentBounds.y * tf.scale;
          const fitBottom = fitTop + layout.contentBounds.height * tf.scale;

          assert.ok(
            fitLeft >= vp.insets.left - 0.5 && fitRight <= vp.w - vp.insets.right + 0.5,
            `${vp.name}: horizontal bounds [${fitLeft.toFixed(1)}, ${fitRight.toFixed(1)}] within [${vp.insets.left}, ${vp.w - vp.insets.right}]`,
          );
          assert.ok(
            fitTop >= vp.insets.top - 0.5 && fitBottom <= vp.h - vp.insets.bottom + 0.5,
            `${vp.name}: vertical bounds [${fitTop.toFixed(1)}, ${fitBottom.toFixed(1)}] within [${vp.insets.top}, ${vp.h - vp.insets.bottom}]`,
          );
        }
      }
    }
  });
});
