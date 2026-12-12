import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_NODES } from '../src/data/index.ts';
import {
  getIntraPlaneEdges,
  getNodeById,
  getNodeCrossPlaneCounts,
  getNodesForPlane,
  isZeroToolWhitespace,
  matchesFilters,
} from '../src/graph/queries.ts';
import {
  getAnchorRelationsForNode,
  getLayerStackSummary,
  projectPlane,
} from '../src/graph/compaction.ts';

describe('queries.ts — filters, cross-plane counts, whitespace & plane helpers', () => {
  it('matches universal nodes under vertical domain lenses (swe, personal, enterprise)', () => {
    const portableMemory = getNodeById('portable-memory');
    const linear = getNodeById('linear');
    const okta = getNodeById('okta-agent-auth');
    assert.ok(portableMemory && linear && okta);

    // universal node stays visible under enterprise even though domains = ['universal', 'personal', 'swe']
    assert.equal(matchesFilters(portableMemory, 'enterprise', '', false), true);
    // swe+enterprise node does not match personal
    assert.equal(matchesFilters(linear, 'personal', '', false), false);
    assert.equal(matchesFilters(linear, 'enterprise', '', false), true);
    // enterprise-only node does not match universal
    assert.equal(matchesFilters(okta, 'universal', '', false), false);
    assert.equal(matchesFilters(portableMemory, 'universal', '', false), true);
  });

  it('spotlights beyondVibeOnly on concepts/problems directly and on entities via 1-hop edges', () => {
    const behavioral = getNodeById('behavioral-verification');
    const durable = getNodeById('durable-sessions');
    const cognition = getNodeById('cognition-devin');
    const n8n = getNodeById('n8n');
    const vantle = getNodeById('vantle');
    assert.ok(behavioral && durable && cognition && n8n && vantle);

    assert.equal(matchesFilters(behavioral, 'all', '', true), true);
    assert.equal(matchesFilters(durable, 'all', '', true), false);

    // Entities connected to beyondVibeCoding concepts/problems spotlight on Ecosystem
    assert.equal(matchesFilters(cognition, 'all', '', true), true);
    assert.equal(matchesFilters(vantle, 'all', '', true), true);
    // n8n only connects to multi-agent-topology and multi-agent-error-compounding (neither marked beyondVibeCoding)
    assert.equal(matchesFilters(n8n, 'all', '', true), false);
  });

  it('identifies the exact 3 zero-tool whitespace problems', () => {
    const whitespaceIds = ALL_NODES.filter(isZeroToolWhitespace)
      .map((n) => n.id)
      .sort();

    assert.deepEqual(whitespaceIds, [
      'cross-harness-portability',
      'prompt-injection-cascades',
      'walled-garden-blocking',
    ]);
  });

  it('computes accurate cross-plane connection counts', () => {
    assert.deepEqual(getNodeCrossPlaneCounts('cognition-devin'), {
      foundations: 2,
      problems: 2,
      ecosystem: 1,
    });

    assert.deepEqual(getNodeCrossPlaneCounts('walled-garden-blocking'), {
      foundations: 0,
      problems: 0,
      ecosystem: 0,
    });

    assert.deepEqual(getNodeCrossPlaneCounts('trusting-done'), {
      foundations: 2,
      problems: 1,
      ecosystem: 3,
    });
  });

  it('returns plane nodes and intra-plane edges cleanly', () => {
    assert.equal(getNodesForPlane('foundations').length, 12);
    assert.equal(getNodesForPlane('problems').length, 11);
    assert.equal(getNodesForPlane('ecosystem').length, 12);

    assert.equal(getIntraPlaneEdges('foundations').length, 8);
    assert.equal(getIntraPlaneEdges('problems').length, 3);
    assert.equal(getIntraPlaneEdges('ecosystem').length, 6);

    const subset = new Set(['vantle', 'cognition-devin', 'claude-code']);
    const subsetEdges = getIntraPlaneEdges('ecosystem', subset);
    assert.equal(subsetEdges.length, 2);
  });
});

describe('compaction.ts — Layer Stack, Cross-Plane Projection & Relation Rationales', () => {
  it('renders full mode across all 3 planes when anchorId is null', () => {
    const stack = getLayerStackSummary(null);
    assert.equal(stack.length, 3);
    assert.deepEqual(
      stack.map((s) => ({ plane: s.plane, badgeText: s.badgeText, statusSummary: s.statusSummary })),
      [
        {
          plane: 'foundations',
          badgeText: '',
          statusSummary: 'Durable architectural primitives',
        },
        {
          plane: 'problems',
          badgeText: '',
          statusSummary: '11 open fault lines',
        },
        {
          plane: 'ecosystem',
          badgeText: '',
          statusSummary: '12 tools & companies',
        },
      ],
    );

    const fProj = projectPlane('foundations', null);
    assert.equal(fProj.mode, 'full');
    assert.equal(fProj.visibleNodeIds.size, 12);
    assert.equal(fProj.dimmedNodeIds.size, 0);
    assert.equal(fProj.expandedGroups.length, 5);
    assert.equal(fProj.collapsedGroups.length, 0);
    assert.equal(fProj.edges.length, 8);
    assert.equal(fProj.isEmptyCompacted, false);
  });

  it('computes cognition-devin anchor Layer Stack, compacted Problems plane, and exposes rationale', () => {
    const stack = getLayerStackSummary('cognition-devin');
    const byPlane = new Map(stack.map((s) => [s.plane, s]));

    assert.equal(byPlane.get('foundations')?.badgeText, '2 linked');
    assert.equal(byPlane.get('foundations')?.statusSummary, 'of 12 primitives');
    assert.equal(byPlane.get('problems')?.badgeText, '2 linked');
    assert.equal(byPlane.get('problems')?.statusSummary, '1 targets · 1 exposes');
    assert.equal(byPlane.get('ecosystem')?.badgeText, 'Anchor');
    assert.equal(byPlane.get('ecosystem')?.isAnchorPlane, true);
    assert.match(byPlane.get('ecosystem')?.statusSummary ?? '', /^● Cognition \/ Devin · 1 peer$/);

    const problemsProj = projectPlane('problems', 'cognition-devin');
    assert.equal(problemsProj.mode, 'compacted');
    assert.equal(problemsProj.isEmptyCompacted, false);
    assert.deepEqual(
      problemsProj.expandedGroups.map((g) => g.id),
      ['technical-bottlenecks', 'human-ux-friction'],
    );
    assert.deepEqual(
      problemsProj.collapsedGroups.map((g) => g.id),
      ['economic-incentive', 'hype-vs-commoditized'],
    );

    const techGroup = problemsProj.expandedGroups[0];
    assert.deepEqual(
      techGroup.nodes.map((n) => n.id),
      ['trusting-done'],
    );
    assert.equal(techGroup.totalInGroup, 5);
    assert.equal(techGroup.collapsedCount, 4);

    const uxGroup = problemsProj.expandedGroups[1];
    assert.deepEqual(
      uxGroup.nodes.map((n) => n.id),
      ['async-supervision'],
    );

    const trustingBadges = problemsProj.relationToAnchorByNodeId.get('trusting-done') ?? [];
    assert.equal(trustingBadges.length, 1);
    assert.equal(trustingBadges[0].edge.kind, 'exposes');
    assert.equal(trustingBadges[0].label, 'exposes / worsens');
    assert.equal(trustingBadges[0].tone, 'danger');
    assert.ok(trustingBadges[0].note);

    const asyncBadges = problemsProj.relationToAnchorByNodeId.get('async-supervision') ?? [];
    assert.equal(asyncBadges.length, 1);
    assert.equal(asyncBadges[0].edge.kind, 'targets');
    assert.equal(asyncBadges[0].label, 'targets / mitigates');
    assert.equal(asyncBadges[0].tone, 'positive');

    const inspectorBadges = getAnchorRelationsForNode('trusting-done', 'cognition-devin');
    assert.equal(inspectorBadges.length, 1);
    assert.equal(inspectorBadges[0].label, 'exposes / worsens');
    assert.match(inspectorBadges[0].note ?? '', /verification bottlenecks/i);
  });

  it('handles walled-garden-blocking 0-linked empty compacted state honestly', () => {
    const stack = getLayerStackSummary('walled-garden-blocking');
    const byPlane = new Map(stack.map((s) => [s.plane, s]));

    assert.equal(byPlane.get('foundations')?.badgeText, '0 linked');
    assert.equal(byPlane.get('foundations')?.statusSummary, 'of 12 primitives');
    assert.equal(byPlane.get('problems')?.badgeText, 'Anchor');
    assert.equal(byPlane.get('ecosystem')?.badgeText, '0 linked');
    assert.equal(byPlane.get('ecosystem')?.statusSummary, 'of 12 tools');

    const fProj = projectPlane('foundations', 'walled-garden-blocking');
    assert.equal(fProj.mode, 'compacted');
    assert.equal(fProj.isEmptyCompacted, true);
    assert.equal(fProj.visibleNodeIds.size, 0);
    assert.equal(fProj.expandedGroups.length, 0);
    assert.equal(fProj.collapsedGroups.length, 5);

    const eProj = projectPlane('ecosystem', 'walled-garden-blocking');
    assert.equal(eProj.mode, 'compacted');
    assert.equal(eProj.isEmptyCompacted, true);
    assert.equal(eProj.visibleNodeIds.size, 0);
  });

  it('projects trusting-done onto Ecosystem with vantle, cognition-devin, claude-code and intra-plane edges', () => {
    const ecoProj = projectPlane('ecosystem', 'trusting-done');
    assert.equal(ecoProj.mode, 'compacted');
    assert.deepEqual([...ecoProj.visibleNodeIds].sort(), [
      'claude-code',
      'cognition-devin',
      'vantle',
    ]);

    const vantleBadges = ecoProj.relationToAnchorByNodeId.get('vantle') ?? [];
    assert.equal(vantleBadges[0].edge.kind, 'targets');
    assert.equal(vantleBadges[0].tone, 'positive');

    const devinBadges = ecoProj.relationToAnchorByNodeId.get('cognition-devin') ?? [];
    assert.equal(devinBadges[0].edge.kind, 'exposes');
    assert.equal(devinBadges[0].tone, 'danger');

    const ccBadges = ecoProj.relationToAnchorByNodeId.get('claude-code') ?? [];
    assert.equal(ccBadges[0].edge.kind, 'exposes');
    assert.equal(ccBadges[0].tone, 'danger');

    const edgePairs = ecoProj.edges.map((e) => `${e.from}->${e.to}`).sort();
    assert.deepEqual(edgePairs, ['cognition-devin->claude-code', 'vantle->claude-code']);
  });

  it('supports same-plane focus vs. compactSamePlane: true', () => {
    const focusProj = projectPlane('ecosystem', 'cognition-devin', false);
    assert.equal(focusProj.mode, 'same-plane-focus');
    assert.equal(focusProj.visibleNodeIds.size, 12);
    assert.deepEqual([...focusProj.highlightedNodeIds].sort(), [
      'claude-code',
      'cognition-devin',
    ]);
    assert.equal(focusProj.dimmedNodeIds.size, 10);
    assert.equal(focusProj.edges.length, 6);

    const compactProj = projectPlane('ecosystem', 'cognition-devin', true);
    assert.equal(compactProj.mode, 'compacted');
    assert.deepEqual([...compactProj.visibleNodeIds].sort(), [
      'claude-code',
      'cognition-devin',
    ]);
    assert.equal(compactProj.dimmedNodeIds.size, 0);
    assert.equal(compactProj.expandedGroups.length, 1);
    assert.equal(compactProj.expandedGroups[0].id, 'harnesses-workflows');
    assert.equal(compactProj.collapsedGroups.length, 3);
    assert.equal(compactProj.edges.length, 1);
    assert.equal(compactProj.edges[0].id, 'e-cmp-devin-cc');
  });
});
