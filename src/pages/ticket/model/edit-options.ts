import { BUILDINGS, type Building } from '@/shared/config';
import { rootCategory, type Category, type Location, type Ticket } from '@/entities/ticket';

export interface CategoryGroup {
  root: Category;
  children: Category[];
}

/* Inactive categories and rooms stay in the list only for a ticket that already uses them */
export function categoryGroups(categories: readonly Category[], t: Ticket): CategoryGroup[] {
  const currentRoot = rootCategory(categories, t.category).id;
  return categories
    .filter(c => !c.parent && !c.virtual && (c.active || c.id === currentRoot))
    .map(root => ({
      root,
      children: categories.filter(c => c.parent === root.id && (c.active || c.id === t.category)),
    }));
}

export interface LocationGroup {
  building: Building;
  label: string;
  items: Location[];
}

export function locationGroups(locations: readonly Location[], t: Ticket): LocationGroup[] {
  return (Object.keys(BUILDINGS) as Building[]).map(building => ({
    building,
    label: BUILDINGS[building],
    items: locations.filter(l => l.building === building && (l.active || l.id === t.location)),
  }));
}
