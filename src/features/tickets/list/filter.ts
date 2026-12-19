import { findCategory, rootCategory } from '@/domain/categories';
import { isActive } from '@/domain/constants/statuses';
import type { Category, Location, Ticket } from '@/domain/types';
import type { Refs } from '@/state/queries/refs-data';
import { PAGE_SIZE, type ListQuery, type SortKey } from './query';

export const placeOf = (t: Ticket, locations: readonly Location[]): string =>
  locations.find(l => l.id === t.location)?.name || t.location_name || '—';

export const categoryName = (t: Ticket, categories: readonly Category[]): string =>
  findCategory(categories, t.category).name;

export function filterTickets(tickets: readonly Ticket[], q: ListQuery, refs: Refs): Ticket[] {
  const text = q.q.toLowerCase();
  const building = (t: Ticket) => refs.locations.find(l => l.id === t.location)?.building;
  return tickets.filter(
    t =>
      (!text ||
        `${t.number} ${t.title} ${placeOf(t, refs.locations)}`.toLowerCase().includes(text)) &&
      (!q.prio || t.priority === q.prio) &&
      (!q.cat || String(rootCategory(refs.categories, t.category).id) === q.cat) &&
      (!q.bld || building(t) === q.bld) &&
      (!q.asg || String(t.assignee ?? 'none') === q.asg),
  );
}

/* Для новой заявки горит срок реакции, для остальных — срок выполнения */
const urgency = (t: Ticket): string => (t.status === 'new' ? t.reaction_due_at : t.due_at) ?? '';

const COMPARE: Record<SortKey, (a: Ticket, b: Ticket) => number> = {
  due: (a, b) => Number(isActive(b)) - Number(isActive(a)) || urgency(a).localeCompare(urgency(b)),
  new: (a, b) => b.created_at.localeCompare(a.created_at),
  old: (a, b) => a.created_at.localeCompare(b.created_at),
};

export const sortTickets = (tickets: readonly Ticket[], sort: SortKey): Ticket[] =>
  [...tickets].sort(COMPARE[sort]);

export interface Page<T> {
  items: T[];
  page: number;
  pages: number;
  from: number;
  to: number;
  total: number;
}

/* Номер страницы из адреса подрезается до существующей */
export function paginate<T>(items: readonly T[], page: number, size = PAGE_SIZE): Page<T> {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(pages, Math.max(1, page));
  const start = (current - 1) * size;
  const shown = items.slice(start, start + size);
  return {
    items: shown,
    page: current,
    pages,
    from: start + 1,
    to: start + shown.length,
    total: items.length,
  };
}
