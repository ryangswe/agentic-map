import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ATLAS_URL_STATE,
  parseAtlasUrl,
  serializeAtlasUrl,
} from '../src/graph/urlState.ts';
import type { AtlasUrlState } from '../src/graph/urlState.ts';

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
        compactSamePlane: false,
      },
      {
        plane: 'ecosystem',
        anchorId: 'trusting-done',
        inspectedId: null,
        domain: 'enterprise',
        beyondVibeOnly: false,
        compactSamePlane: true,
      },
      {
        plane: 'foundations',
        anchorId: 'behavioral-verification',
        inspectedId: 'behavioral-verification',
        domain: 'universal',
        beyondVibeOnly: true,
        compactSamePlane: true,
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
      plane: 'foundations',
      anchorId: 'mcp',
      inspectedId: null,
      domain: 'all',
      beyondVibeOnly: false,
      compactSamePlane: false,
    });
    assert.equal(qs, '?anchor=mcp');
  });

  it('safely degrades invalid node IDs, planes, and domains', () => {
    const parsed = parseAtlasUrl(
      '?plane=nonexistent&anchor=bad-node&inspect=missing-id&domain=gaming&lens=other&compact=1',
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
      plane: 'problems',
      anchorId: 'trusting-done',
      inspectedId: 'trusting-done',
      domain: 'all',
      beyondVibeOnly: false,
      compactSamePlane: false,
    });

    assert.deepEqual(parseAtlasUrl('?view=neighborhood&node=does-not-exist'), DEFAULT_ATLAS_URL_STATE);
  });
});
