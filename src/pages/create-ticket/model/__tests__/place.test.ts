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

describe('floors and rooms', () => {
  it('floors come from the building’s active rooms in ascending order', () => {
    expect(floorsOf(LOCATIONS, 'A')).toEqual([1, 2]);
    expect(floorsOf(LOCATIONS, 'B')).toEqual([1]);
  });

  it('a nonexistent floor is replaced with the building’s first floor', () => {
    expect(effectiveFloor(draftOf({ b: 'A', f: 2 }), LOCATIONS)).toBe(2);
    expect(effectiveFloor(draftOf({ b: 'A', f: 9 }), LOCATIONS)).toBe(1);
    expect(effectiveFloor(draftOf({ b: 'B', f: null }), LOCATIONS)).toBe(1);
  });

  it('the floor list has active rooms only', () => {
    expect(roomsOf(LOCATIONS, 'A', 2).map(l => l.id)).toEqual([2, 3]);
    expect(roomsOf(LOCATIONS, 'A', 3)).toEqual([]);
  });
});

describe('room from the URL or the map', () => {
  it('fills in the room along with its building and floor', () => {
    expect(withRoom(draftOf(), LOCATIONS, 5)).toMatchObject({ loc: 5, b: 'B', f: 1 });
  });

  it('an unknown or disabled room is ignored', () => {
    const d = draftOf({ desc: 'text' });
    expect(withRoom(d, LOCATIONS, 99)).toBe(d);
    expect(withRoom(d, LOCATIONS, 4)).toBe(d);
    expect(withRoom(d, LOCATIONS, null)).toBe(d);
  });
});

describe('categories', () => {
  it('sections and subcategories are active ones only', () => {
    expect(rootCategories(CATEGORIES).map(c => c.id)).toEqual([1, 2, -1]);
    expect(subCategories(CATEGORIES, 1).map(c => c.id)).toEqual([11, 12]);
  });

  it('the section follows the category, or the selection without one', () => {
    expect(selectedRoot(draftOf({ cat: 12, root: null }), CATEGORIES)).toBe(1);
    expect(selectedRoot(draftOf({ cat: null, root: 1 }), CATEGORIES)).toBe(1);
    expect(selectedRoot(draftOf(), CATEGORIES)).toBeNull();
  });

  it('a section with subcategories needs a narrower choice, others are selected right away', () => {
    expect(chooseRoot(CATEGORIES, 1)).toEqual({ root: 1, cat: null });
    expect(chooseRoot(CATEGORIES, 2)).toEqual({ root: 2, cat: 2 });
    expect(chooseRoot(CATEGORIES, -1)).toEqual({ root: -1, cat: -1 });
  });
});
