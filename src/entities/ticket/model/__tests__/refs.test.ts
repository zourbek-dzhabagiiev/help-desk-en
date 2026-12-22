import { describe, expect, it } from 'vitest';
import { OTHER_CATEGORY, mapRefs } from '../refs';

describe('mapRefs', () => {
  const cat = { id: 1, name: 'Сантехника', slug: 'plumbing', parent: null };
  const loc = { id: 5, building: 'A', floor: 1, zone: 'meeting', name: '101' } as const;

  it('добавляет виртуальную категорию «Другое» в конец', () => {
    const { categories } = mapRefs([cat], []);
    expect(categories).toHaveLength(2);
    expect(categories.at(-1)).toBe(OTHER_CATEGORY);
    expect(categories[0]).toMatchObject({ id: 1, icon: 'droplet', active: true });
  });

  it('переводит помещения', () => {
    expect(mapRefs([], [loc]).locations[0]).toMatchObject({ id: 5, name: '101', active: true });
  });
});
