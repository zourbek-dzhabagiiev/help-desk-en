import { describe, expect, it } from 'vitest';
import type { Comment } from '@/entities/ticket/model/ticket';
import { isSendable, isSubmitShortcut, visibleComments } from '../comments';

const c = (id: number, internal: boolean): Comment => ({
  id,
  author: 1,
  text: 't',
  internal,
  at: '',
});

describe('комментарии', () => {
  it('служебные видят только сотрудники', () => {
    const list = [c(1, false), c(2, true)];
    expect(visibleComments(list, false).map(x => x.id)).toEqual([1]);
    expect(visibleComments(list, true).map(x => x.id)).toEqual([1, 2]);
  });
  it('пустой и пробельный текст не отправляется', () => {
    expect(isSendable('  \n ')).toBe(false);
    expect(isSendable(' привет ')).toBe(true);
  });
  it('отправка по Ctrl+Enter и Cmd+Enter, но не по Enter', () => {
    const key = { key: 'Enter', ctrlKey: false, metaKey: false };
    expect(isSubmitShortcut(key)).toBe(false);
    expect(isSubmitShortcut({ ...key, ctrlKey: true })).toBe(true);
    expect(isSubmitShortcut({ ...key, metaKey: true })).toBe(true);
    expect(isSubmitShortcut({ key: 'a', ctrlKey: true, metaKey: false })).toBe(false);
  });
});
