import { describe, expect, it } from 'vitest';
import { EMPTY_DRAFT, isEmptyDraft, parseDraft } from '../draft';
import { draftOf } from './fixtures';

describe('чтение черновика', () => {
  it('без черновика или со строкой возвращает пустую форму', () => {
    expect(parseDraft(undefined)).toEqual(EMPTY_DRAFT);
    expect(parseDraft('текст комментария')).toEqual(EMPTY_DRAFT);
  });

  it('старый формат черновика читается как есть', () => {
    const stored = {
      root: 1,
      cat: 11,
      b: 'B',
      f: 2,
      loc: 5,
      detail: 'у окна',
      title: 'Течёт',
      desc: 'Давно',
      prio: 'high',
    };
    expect(parseDraft(stored)).toEqual(stored);
  });

  it('испорченные поля заменяются умолчаниями по одному', () => {
    const d = parseDraft({ cat: '11', b: 'Z', f: 1.5, loc: 5, title: 7, prio: 'urgent' });
    expect(d).toEqual({ ...EMPTY_DRAFT, loc: 5 });
  });

  it('пустую форму отличает от начатой', () => {
    expect(isEmptyDraft(EMPTY_DRAFT)).toBe(true);
    expect(isEmptyDraft(draftOf({ desc: 'а' }))).toBe(false);
  });
});
