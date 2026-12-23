import type { CategoryDto, LocationDto } from '@/shared/api';
import type { Building, Zone } from '@/shared/config';

type Group = [slug: string, name: string, children: string[]];

const GROUPS: Group[] = [
  ['plumbing', 'Plumbing', ['Leak', 'Clog', 'Faucet or toilet tank']],
  ['electricity', 'Electrical', ['No light', 'Outlet not working']],
  ['furniture', 'Furniture', ['Chair or armchair', 'Table']],
  ['cleaning', 'Cleaning', ['Spill', 'Trash']],
  ['it', 'Internet and equipment', ['Wi-Fi', 'Computer', 'Projector']],
  ['hvac', 'Climate', ['Too hot or cold', 'Ventilation']],
  ['doors', 'Doors and locks', ['Lock', 'Door closer']],
];

/* Groups get ids 1–7, subcategories are numbered from 101 in order */
export const CATEGORIES: CategoryDto[] = (() => {
  let child = 100;
  return GROUPS.flatMap(([slug, name, children], i) => [
    { id: i + 1, name, slug, parent: null, is_active: true },
    ...children.map((title, j) => ({
      id: ++child,
      name: title,
      slug: `${slug}-${j + 1}`,
      parent: i + 1,
      is_active: true,
    })),
  ]);
})();

type Room = [building: Building, floor: number, zone: Zone, name: string];

const ROOMS: Room[] = [
  ['A', 1, 'cluster', 'North cluster'],
  ['A', 1, 'kitchen', '1st floor kitchen'],
  ['A', 1, 'wc', '1st floor restroom'],
  ['A', 2, 'cluster', 'South cluster'],
  ['A', 2, 'meeting', 'Meeting room 201'],
  ['A', 2, 'game', 'Game room'],
  ['A', 3, 'cluster', 'Mountain cluster'],
  ['A', 3, 'tech', 'Server room'],
  ['B', 1, 'meeting', 'Tower meeting room'],
  ['B', 1, 'kitchen', 'Building B kitchen'],
  ['B', 2, 'cluster', 'River cluster'],
  ['B', 2, 'wc', '2nd floor restroom'],
];

export const LOCATIONS: LocationDto[] = ROOMS.map(([building, floor, zone, name], i) => ({
  id: i + 1,
  building,
  floor,
  zone,
  name,
  is_active: true,
}));
