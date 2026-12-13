import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_NODES } from '../src/data/index.ts';
import {
  getIntraPlaneEdges,
  getNodeById,
  getNodeCrossPlaneCounts,
  getNodesForPlane,
  getProblemCoverage,
  getTourById,
  getWhitespaceProblems,
  isZeroToolWhitespace,
  matchesFilters,
} from '../src/graph/queries.ts';
import {
  getAnchorRelationsForNode,
  getLayerStackSummary,
  projectPlane,
} from '../src/graph/compaction.ts';
import type { PlaneGroupId } from '../src/graph/compaction.ts';
import type { Tour } from '../src/graph/tourSchema.ts';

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
    const a2a = getNodeById('a2a-protocol');
    const vantle = getNodeById('vantle');
    assert.ok(behavioral && durable && cognition && a2a && vantle);

    assert.equal(matchesFilters(behavioral, 'all', '', true), true);
    assert.equal(matchesFilters(durable, 'all', '', true), false);

    // Entities connected to beyondVibeCoding concepts/problems spotlight on Ecosystem
    assert.equal(matchesFilters(cognition, 'all', '', true), true);
    assert.equal(matchesFilters(vantle, 'all', '', true), true);
    // Entity not connected to any beyondVibeCoding node does not match beyondVibeOnly
    assert.equal(matchesFilters(a2a, 'all', '', true), false);
  });

  it('identifies zero-tool whitespace problems with structural invariants', () => {
    const whitespaceNodes = ALL_NODES.filter(isZeroToolWhitespace);
    const whitespaceIds = whitespaceNodes.map((n) => n.id);

    assert.ok(whitespaceNodes.length >= 3);
    assert.ok(whitespaceIds.includes('cross-harness-portability'));
    assert.ok(whitespaceIds.includes('prompt-injection-cascades'));
    assert.ok(whitespaceIds.includes('walled-garden-blocking'));

    for (const node of whitespaceNodes) {
      assert.equal(node.kind, 'problem');
      assert.equal(node.status, 'unsolved');
      assert.equal(getProblemCoverage(node.id).targetingEntities.length, 0);
    }

    const helperProblems = getWhitespaceProblems();
    assert.deepEqual(
      helperProblems.map((p) => p.id).sort(),
      [...whitespaceIds].sort(),
    );
    for (const problem of helperProblems) {
      assert.equal(problem.kind, 'problem');
      assert.equal(problem.status, 'unsolved');
      assert.equal(getProblemCoverage(problem.id).targetingEntities.length, 0);
    }
  });

  it('filters zero-tool whitespace problems in matchesFilters and looks up tours via getTourById', () => {
    const promptInjection = getNodeById('prompt-injection-cascades');
    const walledGarden = getNodeById('walled-garden-blocking');
    const trustingDone = getNodeById('trusting-done');
    const behavioral = getNodeById('behavioral-verification');
    const vantle = getNodeById('vantle');
    assert.ok(promptInjection && walledGarden && trustingDone && behavioral && vantle);

    // Zero-tool unsolved problems pass whitespaceOnly=true while preserving domain & beyondVibe filters
    assert.equal(matchesFilters(promptInjection, 'all', '', false, true), true);
    assert.equal(matchesFilters(promptInjection, 'personal', '', true, true), true);
    assert.equal(matchesFilters(walledGarden, 'all', '', false, true), true);
    assert.equal(matchesFilters(walledGarden, 'swe', '', false, true), false);
    assert.equal(matchesFilters(walledGarden, 'all', '', true, true), false);

    // Targeted problems, concepts, and entities do not match whitespaceOnly=true
    assert.equal(matchesFilters(trustingDone, 'all', '', false, true), false);
    assert.equal(matchesFilters(behavioral, 'all', '', false, true), false);
    assert.equal(matchesFilters(vantle, 'all', '', false, true), false);

    const fixtureTours: Tour[] = [
      {
        id: 'sample-tour',
        title: 'Sample Tour',
        subtitle: 'Fixture',
        estimatedMinutes: 3,
        audience: 'Engineers',
        steps: [
          {
            id: 's1',
            plane: 'problems',
            headline: 'Start',
            narration: 'Inspecting whitespace',
          },
        ],
      },
    ];
    assert.equal(getTourById('sample-tour', fixtureTours)?.title, 'Sample Tour');
    assert.equal(getTourById('missing-tour', fixtureTours), undefined);
    assert.equal(getTourById(null, fixtureTours), undefined);
    assert.equal(getTourById(undefined, fixtureTours), undefined);
  });

  it('computes accurate cross-plane connection counts', () => {
    assert.deepEqual(getNodeCrossPlaneCounts('cognition-devin'), {
      foundations: 2,
      problems: 2,
      ecosystem: 2,
    });

    assert.deepEqual(getNodeCrossPlaneCounts('walled-garden-blocking'), {
      foundations: 0,
      problems: 0,
      ecosystem: 0,
    });

    assert.deepEqual(getNodeCrossPlaneCounts('trusting-done'), {
      foundations: 2,
      problems: 2,
      ecosystem: 6,
    });
  });

  it('returns plane nodes and intra-plane edges cleanly', () => {
    assert.equal(getNodesForPlane('foundations').length, 18);
    assert.equal(getNodesForPlane('problems').length, 18);
    assert.equal(getNodesForPlane('ecosystem').length, 20);

    assert.equal(getIntraPlaneEdges('foundations').length, 14);
    assert.equal(getIntraPlaneEdges('problems').length, 6);
    assert.equal(getIntraPlaneEdges('ecosystem').length, 11);

    const subset = new Set(['vantle', 'cognition-devin', 'claude-code']);
    const subsetEdges = getIntraPlaneEdges('ecosystem', subset);
    assert.equal(subsetEdges.length, 2);
  });
});

describe('compaction.ts — Layer Stack, Cross-Plane Projection & Relation Rationales', () => {
  it('renders full mode across all 3 planes when anchorId is null', () => {
    const fCount = getNodesForPlane('foundations').length;
    const pCount = getNodesForPlane('problems').length;
    const eCount = getNodesForPlane('ecosystem').length;
    const fEdges = getIntraPlaneEdges('foundations').length;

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
          statusSummary: `${pCount} open fault lines`,
        },
        {
          plane: 'ecosystem',
          badgeText: '',
          statusSummary: `${eCount} tools & companies`,
        },
      ],
    );

    const fProj = projectPlane('foundations', null);
    assert.equal(fProj.mode, 'full');
    assert.equal(fProj.visibleNodeIds.size, fCount);
    assert.equal(fProj.dimmedNodeIds.size, 0);
    assert.equal(fProj.expandedGroups.length, 5);
    assert.equal(fProj.collapsedGroups.length, 0);
    assert.equal(fProj.edges.length, fEdges);
    assert.equal(fProj.isEmptyCompacted, false);
  });

  it('computes cognition-devin anchor Layer Stack, compacted Problems plane, and exposes rationale', () => {
    const fCount = getNodesForPlane('foundations').length;
    const stack = getLayerStackSummary('cognition-devin');
    const byPlane = new Map(stack.map((s) => [s.plane, s]));

    assert.equal(byPlane.get('foundations')?.badgeText, '2 linked');
    assert.equal(byPlane.get('foundations')?.statusSummary, `of ${fCount} primitives`);
    assert.equal(byPlane.get('problems')?.badgeText, '2 linked');
    assert.equal(byPlane.get('problems')?.statusSummary, '1 targets · 1 exposes');
    assert.equal(byPlane.get('ecosystem')?.badgeText, 'Anchor');
    assert.equal(byPlane.get('ecosystem')?.isAnchorPlane, true);
    assert.match(byPlane.get('ecosystem')?.statusSummary ?? '', /^● Cognition \/ Devin · 2 peers$/);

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
    assert.equal(techGroup.collapsedCount, techGroup.totalInGroup - 1);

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
    const fCount = getNodesForPlane('foundations').length;
    const eCount = getNodesForPlane('ecosystem').length;
    const stack = getLayerStackSummary('walled-garden-blocking');
    const byPlane = new Map(stack.map((s) => [s.plane, s]));

    assert.equal(byPlane.get('foundations')?.badgeText, '0 linked');
    assert.equal(byPlane.get('foundations')?.statusSummary, `of ${fCount} primitives`);
    assert.equal(byPlane.get('problems')?.badgeText, 'Anchor');
    assert.equal(byPlane.get('ecosystem')?.badgeText, '0 linked');
    assert.equal(byPlane.get('ecosystem')?.statusSummary, `of ${eCount} tools`);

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

  it('projects trusting-done onto Ecosystem with vantle, coding harnesses, and intra-plane edges', () => {
    const ecoProj = projectPlane('ecosystem', 'trusting-done');
    assert.equal(ecoProj.mode, 'compacted');
    assert.deepEqual([...ecoProj.visibleNodeIds].sort(), [
      'claude-code',
      'cognition-devin',
      'cursor',
      'openai-codex',
      'openhands',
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

    const edgePairs = ecoProj.edges.map((e) => `${e.from}->${e.to}`);
    assert.ok(edgePairs.includes('cognition-devin->claude-code'));
    assert.ok(edgePairs.includes('vantle->claude-code'));
  });

  it('supports same-plane focus vs. compactSamePlane: true', () => {
    const eCount = getNodesForPlane('ecosystem').length;
    const eEdges = getIntraPlaneEdges('ecosystem').length;

    const focusProj = projectPlane('ecosystem', 'cognition-devin', false);
    assert.equal(focusProj.mode, 'same-plane-focus');
    assert.equal(focusProj.visibleNodeIds.size, eCount);
    assert.deepEqual([...focusProj.highlightedNodeIds].sort(), [
      'claude-code',
      'cognition-devin',
      'openhands',
    ]);
    assert.equal(focusProj.dimmedNodeIds.size, eCount - 3);
    assert.equal(focusProj.edges.length, eEdges);

    const compactProj = projectPlane('ecosystem', 'cognition-devin', true);
    assert.equal(compactProj.mode, 'compacted');
    assert.deepEqual([...compactProj.visibleNodeIds].sort(), [
      'claude-code',
      'cognition-devin',
      'openhands',
    ]);
    assert.equal(compactProj.dimmedNodeIds.size, 0);
    assert.equal(compactProj.expandedGroups.length, 1);
    assert.equal(compactProj.expandedGroups[0].id, 'harnesses-workflows');
    assert.equal(compactProj.collapsedGroups.length, 3);
    assert.ok(compactProj.edges.some((e) => e.id === 'e-cmp-devin-cc'));
  });

  it('supports manual group collapse in full mode, preserves isEmptyCompacted: false, and composes with cross-plane compaction', () => {
    const baseFull = projectPlane('foundations', null);
    const targetGroupId: PlaneGroupId = 'substrate-context';
    const baseTargetGroup = baseFull.groups.find((g) => g.id === targetGroupId);
    assert.ok(baseTargetGroup && baseTargetGroup.nodes.length > 0);
    const hiddenIds = new Set(baseTargetGroup.nodes.map((n) => n.id));

    const singleCollapsed = projectPlane(
      'foundations',
      null,
      false,
      new Set<PlaneGroupId>([targetGroupId]),
    );
    assert.equal(singleCollapsed.mode, 'full');
    assert.equal(singleCollapsed.isEmptyCompacted, false);
    assert.equal(singleCollapsed.expandedGroups.length, baseFull.expandedGroups.length - 1);
    assert.equal(singleCollapsed.collapsedGroups.length, 1);

    const collapsedGroup = singleCollapsed.groups.find((g) => g.id === targetGroupId);
    assert.ok(collapsedGroup);
    assert.equal(collapsedGroup.isCollapsed, true);
    assert.equal(collapsedGroup.isManuallyCollapsed, true);
    assert.equal(collapsedGroup.nodes.length, 0);
    assert.equal(collapsedGroup.totalInGroup, baseTargetGroup.totalInGroup);
    assert.equal(collapsedGroup.collapsedCount, baseTargetGroup.nodes.length);

    assert.equal(
      singleCollapsed.visibleNodeIds.size,
      baseFull.visibleNodeIds.size - hiddenIds.size,
    );
    for (const id of hiddenIds) {
      assert.equal(singleCollapsed.visibleNodeIds.has(id), false);
    }
    for (const edge of singleCollapsed.edges) {
      assert.equal(singleCollapsed.visibleNodeIds.has(edge.from), true);
      assert.equal(singleCollapsed.visibleNodeIds.has(edge.to), true);
    }
    assert.ok(
      singleCollapsed.edges.length <= baseFull.edges.length,
      'incident edges to collapsed group are excluded',
    );

    // Collapsing ALL groups on a plane keeps isEmptyCompacted strictly false
    const allFoundationsIds = new Set<PlaneGroupId>(baseFull.groups.map((g) => g.id));
    const allCollapsed = projectPlane('foundations', null, false, allFoundationsIds);
    assert.equal(allCollapsed.isEmptyCompacted, false);
    assert.equal(allCollapsed.expandedGroups.length, 0);
    assert.equal(allCollapsed.collapsedGroups.length, baseFull.groups.length);
    assert.equal(allCollapsed.visibleNodeIds.size, 0);
    assert.equal(allCollapsed.edges.length, 0);
    for (const g of allCollapsed.groups) {
      assert.equal(g.isCollapsed, true);
      assert.equal(g.isManuallyCollapsed, true);
      assert.equal(g.nodes.length, 0);
    }

    // Composes with cross-plane compaction without overwriting auto-collapsed groups
    const baseCompacted = projectPlane('problems', 'cognition-devin');
    const baseTechGroup = baseCompacted.groups.find((g) => g.id === 'technical-bottlenecks');
    assert.ok(baseTechGroup && baseTechGroup.nodes.length > 0);

    const mixedCompacted = projectPlane(
      'problems',
      'cognition-devin',
      false,
      new Set<PlaneGroupId>(['technical-bottlenecks', 'economic-incentive']),
    );
    assert.equal(mixedCompacted.isEmptyCompacted, false);

    const autoCollapsedEco = mixedCompacted.groups.find((g) => g.id === 'economic-incentive');
    assert.ok(autoCollapsedEco);
    assert.equal(autoCollapsedEco.isCollapsed, true);
    assert.equal(Boolean(autoCollapsedEco.isManuallyCollapsed), false);

    const manualTech = mixedCompacted.groups.find((g) => g.id === 'technical-bottlenecks');
    assert.ok(manualTech);
    assert.equal(manualTech.isCollapsed, true);
    assert.equal(manualTech.isManuallyCollapsed, true);
    assert.equal(manualTech.nodes.length, 0);
    assert.equal(manualTech.collapsedCount, baseTechGroup.nodes.length);
    assert.equal(mixedCompacted.visibleNodeIds.has('trusting-done'), false);
    assert.equal(mixedCompacted.relationToAnchorByNodeId.has('trusting-done'), false);
    assert.equal(mixedCompacted.visibleNodeIds.has('async-supervision'), true);

    // Collapsing all remaining expanded groups in compacted mode still keeps isEmptyCompacted false
    const allCompactedCollapsed = projectPlane(
      'problems',
      'cognition-devin',
      false,
      new Set<PlaneGroupId>(baseCompacted.expandedGroups.map((g) => g.id)),
    );
    assert.equal(allCompactedCollapsed.expandedGroups.length, 0);
    assert.equal(allCompactedCollapsed.collapsedGroups.length, baseCompacted.groups.length);
    assert.equal(allCompactedCollapsed.isEmptyCompacted, false);
  });
});
