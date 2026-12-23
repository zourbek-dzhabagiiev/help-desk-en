import { describe, expect, it } from 'vitest';
import { OTHER_CATEGORY, mapRefs } from '../refs';

describe('mapRefs', () => {
  const cat = { id: 1, name: 'Plumbing', slug: 'plumbing', parent: null };
  const loc = { id: 5, building: 'A', floor: 1, zone: 'meeting', name: '101' } as const;

  it('appends the virtual “Other” category', () => {
    const { categories } = mapRefs([cat], []);
    expect(categories).toHaveLength(2);
    expect(categories.at(-1)).toBe(OTHER_CATEGORY);
    expect(categories[0]).toMatchObject({ id: 1, icon: 'droplet', active: true });
  });

  it('maps locations', () => {
    expect(mapRefs([], [loc]).locations[0]).toMatchObject({ id: 5, name: '101', active: true });
  });
});
