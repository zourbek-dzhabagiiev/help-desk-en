import type { CategoryDto, LocationDto } from '@/shared/api/dto';
import type { Category, Location } from './ticket';

const CATEGORY_ICONS: Record<string, string> = {
  plumbing: 'droplet',
  electricity: 'zap',
  furniture: 'armchair',
  cleaning: 'spray-can',
  it: 'wifi',
  hvac: 'wind',
  doors: 'door-open',
};

export const mapCategory = (c: CategoryDto): Category => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  parent: c.parent ?? null,
  active: c.is_active !== false,
  icon: c.parent ? undefined : CATEGORY_ICONS[c.slug] || 'wrench',
});

export const mapLocation = (l: LocationDto): Location => ({
  id: l.id,
  building: l.building,
  floor: l.floor,
  zone: l.zone,
  name: l.name,
  active: l.is_active !== false,
});

/* Заявка без категории показывается как «Другое» */
export const OTHER_CATEGORY: Category = {
  id: -1,
  name: 'Другое',
  parent: null,
  icon: 'ellipsis',
  active: true,
  virtual: true,
};

export interface Refs {
  categories: Category[];
  locations: Location[];
}

export const mapRefs = (cats: readonly CategoryDto[], locs: readonly LocationDto[]): Refs => ({
  categories: [...cats.map(mapCategory), OTHER_CATEGORY],
  locations: locs.map(mapLocation),
});
