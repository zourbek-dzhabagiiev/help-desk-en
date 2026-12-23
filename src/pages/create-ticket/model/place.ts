import type { Building } from '@/shared/config';
import { type Category, type Location, OTHER_CATEGORY_ID, rootCategory } from '@/entities/ticket';
import type { NewDraft } from './draft';

export const floorsOf = (locations: readonly Location[], building: Building): number[] =>
  [...new Set(locations.filter(l => l.building === building && l.active).map(l => l.floor))].sort(
    (a, b) => a - b,
  );

/* The draft’s floor may not exist in the building (old draft, changed reference data):
   then take the building’s first floor */
export function effectiveFloor(d: NewDraft, locations: readonly Location[]): number | null {
  const floors = floorsOf(locations, d.b);
  return d.f !== null && floors.includes(d.f) ? d.f : (floors[0] ?? null);
}

export const roomsOf = (
  locations: readonly Location[],
  building: Building,
  floor: number | null,
): Location[] => locations.filter(l => l.active && l.building === building && l.floor === floor);

/* A room from the campus map or the `?loc=` URL: fill in its building and floor too */
export function withRoom(d: NewDraft, locations: readonly Location[], id: number | null): NewDraft {
  const room = id === null ? undefined : locations.find(l => l.id === id && l.active);
  return room ? { ...d, loc: room.id, b: room.building, f: room.floor } : d;
}

export const rootCategories = (categories: readonly Category[]): Category[] =>
  categories.filter(c => !c.parent && c.active);

export const subCategories = (categories: readonly Category[], root: number): Category[] =>
  categories.filter(c => c.parent === root && c.active);

/* The selected section: by the final category, otherwise by the explicitly chosen section */
export function selectedRoot(d: NewDraft, categories: readonly Category[]): number | null {
  return d.cat === null ? d.root : rootCategory(categories, d.cat).id;
}

/* “Other” and a section without subcategories are selected whole, the rest need a narrower choice */
export function chooseRoot(categories: readonly Category[], root: number): Partial<NewDraft> {
  const whole = root === OTHER_CATEGORY_ID || subCategories(categories, root).length === 0;
  return { root, cat: whole ? root : null };
}
