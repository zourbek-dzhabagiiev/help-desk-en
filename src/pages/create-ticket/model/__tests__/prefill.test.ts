import { describe, expect, it } from 'vitest';
import { applyPrefill } from '../prefill';
import { LOCATIONS, draftOf } from './fixtures';

describe('подстановка помещения из адреса', () => {
  it('новое помещение меняет корпус, этаж и помещение черновика', () => {
    const first = applyPrefill(draftOf(), LOCATIONS, null, 2);
    expect(first.draft).toMatchObject({ loc: 2, b: 'A', f: 2 });

    const next = applyPrefill(first.draft, LOCATIONS, first.applied, 5);
    expect(next.draft).toMatchObject({ loc: 5, b: 'B', f: 1 });
    expect(next.applied).toBe(5);
  });

  it('то же помещение повторно не перетирает правки', () => {
    const first = applyPrefill(draftOf(), LOCATIONS, null, 2);
    const edited = { ...first.draft, loc: 3 };
    expect(applyPrefill(edited, LOCATIONS, first.applied, 2).draft).toBe(edited);
  });

  it('адрес без помещения оставляет черновик как есть', () => {
    const draft = draftOf({ loc: 3 });
    expect(applyPrefill(draft, LOCATIONS, 2, null)).toEqual({ draft, applied: 2 });
  });

  it('неизвестное или выключенное помещение не подставляется', () => {
    const draft = draftOf();
    expect(applyPrefill(draft, LOCATIONS, null, 4).draft).toBe(draft);
    expect(applyPrefill(draft, LOCATIONS, null, 99).draft).toBe(draft);
  });
});
