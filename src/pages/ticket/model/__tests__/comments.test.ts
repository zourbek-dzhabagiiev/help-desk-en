import { describe, expect, it } from 'vitest';
import type { Comment } from '@/entities/ticket';
import { isSendable, isSubmitShortcut, visibleComments } from '../comments';

const c = (id: number, internal: boolean): Comment => ({
  id,
  author: 1,
  text: 't',
  internal,
  at: '',
});

describe('comments', () => {
  it('only staff see internal ones', () => {
    const list = [c(1, false), c(2, true)];
    expect(visibleComments(list, false).map(x => x.id)).toEqual([1]);
    expect(visibleComments(list, true).map(x => x.id)).toEqual([1, 2]);
  });
  it('empty and blank text is not sent', () => {
    expect(isSendable('  \n ')).toBe(false);
    expect(isSendable(' hello ')).toBe(true);
  });
  it('sends on Ctrl+Enter and Cmd+Enter, but not on Enter', () => {
    const key = { key: 'Enter', ctrlKey: false, metaKey: false };
    expect(isSubmitShortcut(key)).toBe(false);
    expect(isSubmitShortcut({ ...key, ctrlKey: true })).toBe(true);
    expect(isSubmitShortcut({ ...key, metaKey: true })).toBe(true);
    expect(isSubmitShortcut({ key: 'a', ctrlKey: true, metaKey: false })).toBe(false);
  });
});
