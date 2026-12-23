import { describe, expect, it } from 'vitest';
import { EMPTY_DRAFT, isEmptyDraft, parseDraft } from '../draft';
import { draftOf } from './fixtures';

describe('reading the draft', () => {
  it('returns an empty form when there is no draft or it is a string', () => {
    expect(parseDraft(undefined)).toEqual(EMPTY_DRAFT);
    expect(parseDraft('comment text')).toEqual(EMPTY_DRAFT);
  });

  it('a saved draft is read as is', () => {
    const stored = {
      root: 1,
      cat: 11,
      b: 'B',
      f: 2,
      loc: 5,
      detail: 'by the window',
      title: 'Leak',
      desc: 'For a while',
      prio: 'high',
    };
    expect(parseDraft(stored)).toEqual(stored);
  });

  it('broken fields are replaced with defaults one by one', () => {
    const d = parseDraft({ cat: '11', b: 'Z', f: 1.5, loc: 5, title: 7, prio: 'urgent' });
    expect(d).toEqual({ ...EMPTY_DRAFT, loc: 5 });
  });

  it('tells an empty form from a started one', () => {
    expect(isEmptyDraft(EMPTY_DRAFT)).toBe(true);
    expect(isEmptyDraft(draftOf({ desc: 'a' }))).toBe(false);
  });
});
