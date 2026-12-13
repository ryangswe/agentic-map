import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Tour } from '../src/graph/tourSchema.ts';
import {
  DEFAULT_ATLAS_URL_STATE,
  parseAtlasUrl,
  serializeAtlasUrl,
} from '../src/graph/urlState.ts';
import type { AtlasUrlState } from '../src/graph/urlState.ts';

const FIXTURE_TOURS: Tour[] = [
  {
    id: 'verification-wall',
    title: 'The Verification Wall',
    subtitle: 'Why coding agents fail after declaring done',
    estimatedMinutes: 4,
    audience: 'Engineering leads',
    steps: [
      { id: 'step-1', plane: 'foundations', headline: 'Step 1', narration: 'One' },
      { id: 'step-2', plane: 'problems', headline: 'Step 2', narration: 'Two' },
      { id: 'step-3', plane: 'ecosystem', headline: 'Step 3', narration: 'Three' },
      { id: 'step-4', plane: 'problems', headline: 'Step 4', narration: 'Four' },
    ],
  },
  {
    id: 'empty-tour',
    title: 'Empty Tour',
    subtitle: 'Edge case fixture',
    estimatedMinutes: 1,
    audience: 'Tests',
    steps: [],
  },
];

describe('urlState.ts — URL parsing, serialization & legacy migration', () => {
  it('returns default landing state with closed inspector when search is empty', () => {
    assert.deepEqual(parseAtlasUrl(''), DEFAULT_ATLAS_URL_STATE);
    assert.deepEqual(parseAtlasUrl('?'), DEFAULT_ATLAS_URL_STATE);
    assert.equal(parseAtlasUrl('').inspectedId, null);
    assert.equal(serializeAtlasUrl(DEFAULT_ATLAS_URL_STATE), '');
  });

  it('round-trips full AtlasUrlState cleanly', () => {
    const cases: AtlasUrlState[] = [
      DEFAULT_ATLAS_URL_STATE,
      {
        plane: 'problems',
        anchorId: 'cognition-devin',
        inspectedId: 'trusting-done',
        domain: 'swe',
        beyondVibeOnly: true,
        whitespaceOnly: false,
        compactSamePlane: false,
        tourId: null,
        tourStep: 0,
      },
      {
        plane: 'ecosystem',
        anchorId: 'trusting-done',
        inspectedId: null,
        domain: 'enterprise',
        beyondVibeOnly: false,
        whitespaceOnly: false,
        compactSamePlane: true,
        tourId: null,
        tourStep: 0,
      },
      {
        plane: 'foundations',
        anchorId: 'behavioral-verification',
        inspectedId: 'behavioral-verification',
        domain: 'universal',
        beyondVibeOnly: true,
        whitespaceOnly: true,
        compactSamePlane: true,
        tourId: null,
        tourStep: 0,
      },
    ];

    for (const state of cases) {
      const serialized = serializeAtlasUrl(state);
      const parsed = parseAtlasUrl(serialized);
      assert.deepEqual(parsed, state);
    }
  });

  it('omits defaults from serialized query strings', () => {
    const qs = serializeAtlasUrl({
      ...DEFAULT_ATLAS_URL_STATE,
      anchorId: 'mcp',
    });
    assert.equal(qs, '?anchor=mcp');
  });

  it('safely degrades invalid node IDs, planes, and domains', () => {
    const parsed = parseAtlasUrl(
      '?plane=nonexistent&anchor=bad-node&inspect=missing-id&domain=gaming&lens=other&compact=1&tour=missing&step=99',
    );
    assert.deepEqual(parsed, DEFAULT_ATLAS_URL_STATE);
    assert.equal(parseAtlasUrl('?compact=1').compactSamePlane, false);
    assert.equal(
      serializeAtlasUrl({ ...DEFAULT_ATLAS_URL_STATE, compactSamePlane: true }),
      '',
    );
  });

  it('migrates v0.1 legacy view and neighborhood query params', () => {
    assert.equal(parseAtlasUrl('?view=concepts').plane, 'foundations');
    assert.equal(parseAtlasUrl('?view=faults').plane, 'problems');
    assert.equal(parseAtlasUrl('?view=ecosystem').plane, 'ecosystem');

    assert.deepEqual(parseAtlasUrl('?view=neighborhood&node=trusting-done'), {
      ...DEFAULT_ATLAS_URL_STATE,
      plane: 'problems',
      anchorId: 'trusting-done',
      inspectedId: 'trusting-done',
    });

    assert.deepEqual(parseAtlasUrl('?view=neighborhood&node=does-not-exist'), DEFAULT_ATLAS_URL_STATE);
  });

  it('round-trips tour and step URL params against available tours and clamps out-of-range steps', () => {
    const stepZeroUrl = serializeAtlasUrl({
      ...DEFAULT_ATLAS_URL_STATE,
      tourId: 'verification-wall',
      tourStep: 0,
    });
    assert.equal(stepZeroUrl, '?tour=verification-wall');
    assert.deepEqual(parseAtlasUrl(stepZeroUrl, FIXTURE_TOURS), {
      ...DEFAULT_ATLAS_URL_STATE,
      tourId: 'verification-wall',
      tourStep: 0,
    });

    const stepThreeUrl = serializeAtlasUrl({
      ...DEFAULT_ATLAS_URL_STATE,
      tourId: 'verification-wall',
      tourStep: 2,
    });
    assert.equal(stepThreeUrl, '?tour=verification-wall&step=3');
    assert.deepEqual(parseAtlasUrl(stepThreeUrl, FIXTURE_TOURS), {
      ...DEFAULT_ATLAS_URL_STATE,
      tourId: 'verification-wall',
      tourStep: 2,
    });

    // Out-of-range step clamping (1-indexed in URL -> 0-indexed in state)
    assert.equal(parseAtlasUrl('?tour=verification-wall&step=0', FIXTURE_TOURS).tourStep, 0);
    assert.equal(parseAtlasUrl('?tour=verification-wall&step=-5', FIXTURE_TOURS).tourStep, 0);
    assert.equal(parseAtlasUrl('?tour=verification-wall&step=999', FIXTURE_TOURS).tourStep, 3);
    assert.equal(parseAtlasUrl('?tour=verification-wall&step=abc', FIXTURE_TOURS).tourStep, 0);

    // Unknown or empty-step tours degrade cleanly
    assert.deepEqual(parseAtlasUrl('?tour=does-not-exist&step=3', FIXTURE_TOURS), DEFAULT_ATLAS_URL_STATE);
    assert.deepEqual(parseAtlasUrl('?tour=empty-tour&step=1', FIXTURE_TOURS), DEFAULT_ATLAS_URL_STATE);
  });

  it('parses whitespace=1 and whitespace=true and serializes whitespace=1', () => {
    const parsedOne = parseAtlasUrl('?plane=problems&whitespace=1');
    assert.equal(parsedOne.plane, 'problems');
    assert.equal(parsedOne.whitespaceOnly, true);

    const parsedTrue = parseAtlasUrl('?whitespace=true');
    assert.equal(parsedTrue.whitespaceOnly, true);

    assert.equal(parseAtlasUrl('?whitespace=0').whitespaceOnly, false);

    const qs = serializeAtlasUrl({
      ...DEFAULT_ATLAS_URL_STATE,
      plane: 'problems',
      whitespaceOnly: true,
    });
    assert.equal(qs, '?plane=problems&whitespace=1');
    assert.deepEqual(parseAtlasUrl(qs), {
      ...DEFAULT_ATLAS_URL_STATE,
      plane: 'problems',
      whitespaceOnly: true,
    });
  });
});
