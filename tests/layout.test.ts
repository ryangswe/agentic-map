import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_NODES } from '../src/data/index.ts';
import { PLANES } from '../src/graph/schema.ts';
import { projectPlane } from '../src/graph/compaction.ts';
import type { PlaneGroupId } from '../src/graph/compaction.ts';
import {
  computeFitTransform,
  computeFocusTransform,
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

  it('maintains all geometric invariants across all graph nodes anchored on all 3 planes (focus & compacted)', () => {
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

  it('lays out 1 manually collapsed group and all-collapsed groups across all 3 planes without overlaps', () => {
    for (const p of PLANES) {
      const fullProj = projectPlane(p.id, null);
      assert.ok(fullProj.groups.length >= 2);
      const firstGroupId = fullProj.groups[0].id;

      // Single manually collapsed group
      const oneCollapsedProj = projectPlane(
        p.id,
        null,
        false,
        new Set<PlaneGroupId>([firstGroupId]),
      );
      const oneLayout = layoutPlane(oneCollapsedProj);
      assertLayoutInvariants(oneLayout, `manual-one:${p.id}`);
      assert.equal(oneLayout.groups.length, fullProj.groups.length);
      const positionedCollapsed = oneLayout.groups.filter((g) => g.isCollapsed);
      assert.equal(positionedCollapsed.length, 1);
      assert.equal(positionedCollapsed[0].id, firstGroupId);
      assert.equal(positionedCollapsed[0].isManuallyCollapsed, true);
      assert.equal(positionedCollapsed[0].visibleCount, 0);
      assert.ok(positionedCollapsed[0].rect.width > 0 && positionedCollapsed[0].rect.height > 0);

      // All groups manually collapsed
      const allGroupIds = new Set<PlaneGroupId>(fullProj.groups.map((g) => g.id));
      const allCollapsedProj = projectPlane(p.id, null, false, allGroupIds);
      assert.equal(allCollapsedProj.isEmptyCompacted, false);
      const allLayout = layoutPlane(allCollapsedProj);
      assertLayoutInvariants(allLayout, `manual-all:${p.id}`);
      assert.equal(allLayout.nodes.length, 0);
      assert.equal(allLayout.edges.length, 0);
      assert.equal(allLayout.groups.length, fullProj.groups.length);
      for (const g of allLayout.groups) {
        assert.equal(g.isCollapsed, true);
        assert.equal(g.isManuallyCollapsed, true);
        assert.ok(g.rect.width > 0 && g.rect.height > 0);
      }
    }

    // Compacted plane where all expanded groups are also manually collapsed
    const compactedBase = projectPlane('problems', 'cognition-devin');
    const compactedAllCollapsedProj = projectPlane(
      'problems',
      'cognition-devin',
      false,
      new Set<PlaneGroupId>(compactedBase.expandedGroups.map((g) => g.id)),
    );
    const compactedAllLayout = layoutPlane(compactedAllCollapsedProj);
    assertLayoutInvariants(compactedAllLayout, 'manual-all-compacted:problems');
    assert.equal(compactedAllLayout.groups.length, compactedBase.groups.length);
    assert.equal(compactedAllLayout.nodes.length, 0);
  });

  it('computes centered, clamped Focus transforms across desktop, inspector laptop, and mobile viewports', () => {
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

    for (const p of PLANES) {
      const layout = layoutPlane(projectPlane(p.id, null));
      assert.ok(layout.nodes.length >= 2);
      const singleTarget = layout.nodes[0];
      const clusterTargets = [layout.nodes[0], layout.nodes[layout.nodes.length - 1]];

      for (const vp of viewports) {
        const availW = Math.max(120, vp.w - vp.insets.left - vp.insets.right);
        const availH = Math.max(120, vp.h - vp.insets.top - vp.insets.bottom);
        const safeCenterX = vp.insets.left + availW / 2;
        const safeCenterY = vp.insets.top + availH / 2;

        // 1. Single node framing respects preferredScale=1.0 and centers inside safe insets
        const singleTf = computeFocusTransform(
          layout,
          [singleTarget.node.id],
          vp.w,
          vp.h,
          vp.insets,
        );
        assert.ok(
          Number.isFinite(singleTf.x) &&
            Number.isFinite(singleTf.y) &&
            Number.isFinite(singleTf.scale),
          `${p.id}/${vp.name}: finite single-node focus transform`,
        );
        assert.equal(singleTf.scale, 1.0, `${p.id}/${vp.name}: respects preferredScale 1.0`);

        const screenCenterX =
          singleTf.x + (singleTarget.rect.x + singleTarget.rect.width / 2) * singleTf.scale;
        const screenCenterY =
          singleTf.y + (singleTarget.rect.y + singleTarget.rect.height / 2) * singleTf.scale;
        assert.ok(
          Math.abs(screenCenterX - safeCenterX) < 0.5 &&
            Math.abs(screenCenterY - safeCenterY) < 0.5,
          `${p.id}/${vp.name}: single node centered within safe insets`,
        );

        // Custom preferredScale option
        const zoomedTf = computeFocusTransform(
          layout,
          [singleTarget.node.id],
          vp.w,
          vp.h,
          vp.insets,
          { preferredScale: 1.25, maxScale: 1.8 },
        );
        assert.ok(
          Number.isFinite(zoomedTf.x) &&
            Number.isFinite(zoomedTf.y) &&
            zoomedTf.scale >= 0.25 &&
            zoomedTf.scale <= 1.25,
        );

        // 2. Multi-node cluster framing fits padded bounding box cleanly
        const clusterTf = computeFocusTransform(
          layout,
          clusterTargets.map((n) => n.node.id),
          vp.w,
          vp.h,
          vp.insets,
        );
        assert.ok(
          Number.isFinite(clusterTf.x) &&
            Number.isFinite(clusterTf.y) &&
            Number.isFinite(clusterTf.scale),
          `${p.id}/${vp.name}: finite cluster focus transform`,
        );
        assert.ok(clusterTf.scale >= 0.25 && clusterTf.scale <= 1.0);

        const minX = Math.min(...clusterTargets.map((n) => n.rect.x)) - 56;
        const minY = Math.min(...clusterTargets.map((n) => n.rect.y)) - 56;
        const maxX = Math.max(...clusterTargets.map((n) => n.rect.x + n.rect.width)) + 56;
        const maxY = Math.max(...clusterTargets.map((n) => n.rect.y + n.rect.height)) + 56;
        const rawScale = Math.min(availW / (maxX - minX), availH / (maxY - minY));
        if (rawScale >= 0.25) {
          const fitLeft = clusterTf.x + minX * clusterTf.scale;
          const fitRight = clusterTf.x + maxX * clusterTf.scale;
          const fitTop = clusterTf.y + minY * clusterTf.scale;
          const fitBottom = clusterTf.y + maxY * clusterTf.scale;
          assert.ok(
            fitLeft >= vp.insets.left - 0.5 && fitRight <= vp.w - vp.insets.right + 0.5,
            `${p.id}/${vp.name}: cluster horizontal bounds inside safe insets`,
          );
          assert.ok(
            fitTop >= vp.insets.top - 0.5 && fitBottom <= vp.h - vp.insets.bottom + 0.5,
            `${p.id}/${vp.name}: cluster vertical bounds inside safe insets`,
          );
        }

        // 3. Missing-target fallback matches computeFitTransform
        const fallbackMissing = computeFocusTransform(
          layout,
          ['nonexistent-node-id'],
          vp.w,
          vp.h,
          vp.insets,
        );
        const fallbackEmpty = computeFocusTransform(layout, [], vp.w, vp.h, vp.insets);
        const expectedFit = computeFitTransform(layout.contentBounds, vp.w, vp.h, vp.insets);
        assert.deepEqual(fallbackMissing, expectedFit);
        assert.deepEqual(fallbackEmpty, expectedFit);
      }
    }
  });
});
