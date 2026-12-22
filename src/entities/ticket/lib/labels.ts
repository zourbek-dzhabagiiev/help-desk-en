import { findCategory } from '../model/categories';
import type { Category, Location, Ticket } from '../model/ticket';

export const placeOf = (t: Ticket, locations: readonly Location[]): string =>
  locations.find(l => l.id === t.location)?.name || t.location_name || '—';

export const categoryName = (t: Ticket, categories: readonly Category[]): string =>
  findCategory(categories, t.category).name;
