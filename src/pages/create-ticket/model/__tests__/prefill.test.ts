import { describe, expect, it } from 'vitest';
import { applyPrefill } from '../prefill';
import { LOCATIONS, draftOf } from './fixtures';

describe('prefilling the room from the URL', () => {
  it('a new room changes the draft’s building, floor and room', () => {
    const first = applyPrefill(draftOf(), LOCATIONS, null, 2);
    expect(first.draft).toMatchObject({ loc: 2, b: 'A', f: 2 });

    const next = applyPrefill(first.draft, LOCATIONS, first.applied, 5);
    expect(next.draft).toMatchObject({ loc: 5, b: 'B', f: 1 });
    expect(next.applied).toBe(5);
  });

  it('the same room again doesn’t overwrite edits', () => {
    const first = applyPrefill(draftOf(), LOCATIONS, null, 2);
    const edited = { ...first.draft, loc: 3 };
    expect(applyPrefill(edited, LOCATIONS, first.applied, 2).draft).toBe(edited);
  });

  it('a URL without a room leaves the draft as is', () => {
    const draft = draftOf({ loc: 3 });
    expect(applyPrefill(draft, LOCATIONS, 2, null)).toEqual({ draft, applied: 2 });
  });

  it('an unknown or disabled room is not filled in', () => {
    const draft = draftOf();
    expect(applyPrefill(draft, LOCATIONS, null, 4).draft).toBe(draft);
    expect(applyPrefill(draft, LOCATIONS, null, 99).draft).toBe(draft);
  });
});
