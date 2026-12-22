import { describe, expect, it } from 'vitest';
import {
  chooseRoot,
  effectiveFloor,
  floorsOf,
  rootCategories,
  roomsOf,
  selectedRoot,
  subCategories,
  withRoom,
} from '../place';
import { CATEGORIES, LOCATIONS, draftOf } from './fixtures';

describe('этажи и помещения', () => {
  it('этажи берутся из активных помещений корпуса по возрастанию', () => {
    expect(floorsOf(LOCATIONS, 'A')).toEqual([1, 2]);
    expect(floorsOf(LOCATIONS, 'B')).toEqual([1]);
  });

  it('несуществующий этаж заменяется первым этажом корпуса', () => {
    expect(effectiveFloor(draftOf({ b: 'A', f: 2 }), LOCATIONS)).toBe(2);
    expect(effectiveFloor(draftOf({ b: 'A', f: 9 }), LOCATIONS)).toBe(1);
    expect(effectiveFloor(draftOf({ b: 'B', f: null }), LOCATIONS)).toBe(1);
  });

  it('в списке этажа только активные помещения', () => {
    expect(roomsOf(LOCATIONS, 'A', 2).map(l => l.id)).toEqual([2, 3]);
    expect(roomsOf(LOCATIONS, 'A', 3)).toEqual([]);
  });
});

describe('помещение из адреса или с карты', () => {
  it('подставляет помещение вместе с корпусом и этажом', () => {
    expect(withRoom(draftOf(), LOCATIONS, 5)).toMatchObject({ loc: 5, b: 'B', f: 1 });
  });

  it('неизвестное и выключенное помещение игнорируется', () => {
    const d = draftOf({ desc: 'текст' });
    expect(withRoom(d, LOCATIONS, 99)).toBe(d);
    expect(withRoom(d, LOCATIONS, 4)).toBe(d);
    expect(withRoom(d, LOCATIONS, null)).toBe(d);
  });
});

describe('категории', () => {
  it('разделы и подкатегории — только активные', () => {
    expect(rootCategories(CATEGORIES).map(c => c.id)).toEqual([1, 2, -1]);
    expect(subCategories(CATEGORIES, 1).map(c => c.id)).toEqual([11, 12]);
  });

  it('раздел определяется по категории, а без неё — по выбору', () => {
    expect(selectedRoot(draftOf({ cat: 12, root: null }), CATEGORIES)).toBe(1);
    expect(selectedRoot(draftOf({ cat: null, root: 1 }), CATEGORIES)).toBe(1);
    expect(selectedRoot(draftOf(), CATEGORIES)).toBeNull();
  });

  it('раздел с подкатегориями требует уточнения, остальные выбираются сразу', () => {
    expect(chooseRoot(CATEGORIES, 1)).toEqual({ root: 1, cat: null });
    expect(chooseRoot(CATEGORIES, 2)).toEqual({ root: 2, cat: 2 });
    expect(chooseRoot(CATEGORIES, -1)).toEqual({ root: -1, cat: -1 });
  });
});
