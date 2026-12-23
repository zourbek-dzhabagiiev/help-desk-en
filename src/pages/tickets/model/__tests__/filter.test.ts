import { describe, expect, it } from 'vitest';
import { hoursFromNow, makeTicket } from '@/entities/ticket/testing';
import { type Category, type Location, placeOf } from '@/entities/ticket';
import { filterTickets, paginate, sortTickets } from '../filter';
import { parseListQuery } from '../query';

const locations: Location[] = [
  { id: 1, building: 'A', floor: 1, zone: 'wc', name: 'Restroom A1', active: true },
  { id: 2, building: 'B', floor: 2, zone: 'cluster', name: 'Cluster B2', active: true },
];
const categories: Category[] = [
  { id: 10, name: 'Plumbing', parent: null, active: true },
  { id: 11, name: 'Leak', parent: 10, active: true },
  { id: 20, name: 'Light', parent: null, active: true },
];
const refs = { locations, categories };
const query = (s: string) => parseListQuery(new URLSearchParams(s));

const a = makeTicket({ id: 1, number: 'T-00001', title: 'Leaking tap', location: 1, category: 11 });
const b = makeTicket({
  id: 2,
  number: 'T-00002',
  title: 'Lamp is out',
  location: 2,
  category: 20,
  priority: 'high',
  assignee: 7,
});
const ids = (list: { id: number }[]) => list.map(t => t.id);

describe('list filters', () => {
  it('without conditions everything stays', () => {
    expect(ids(filterTickets([a, b], query(''), refs))).toEqual([1, 2]);
  });
  it('searches by number, subject and room ignoring case', () => {
    expect(ids(filterTickets([a, b], query('q=TAP'), refs))).toEqual([1]);
    expect(ids(filterTickets([a, b], query('q=00002'), refs))).toEqual([2]);
    expect(ids(filterTickets([a, b], query('q=cluster'), refs))).toEqual([2]);
  });
  it('priority, building and technician', () => {
    expect(ids(filterTickets([a, b], query('prio=high'), refs))).toEqual([2]);
    expect(ids(filterTickets([a, b], query('bld=A'), refs))).toEqual([1]);
    expect(ids(filterTickets([a, b], query('asg=7'), refs))).toEqual([2]);
    expect(ids(filterTickets([a, b], query('asg=none'), refs))).toEqual([1]);
  });
  it('the category is compared by its root: a subcategory belongs to the section', () => {
    expect(ids(filterTickets([a, b], query('cat=10'), refs))).toEqual([1]);
  });
  it('conditions add up', () => {
    expect(ids(filterTickets([a, b], query('bld=B&prio=low'), refs))).toEqual([]);
  });
});

describe('ticket room', () => {
  it('comes from reference data, otherwise from the ticket, otherwise a dash', () => {
    expect(placeOf(a, locations)).toBe('Restroom A1');
    expect(placeOf(makeTicket({ location: 99, location_name: 'Storage' }), locations)).toBe(
      'Storage',
    );
    expect(placeOf(makeTicket({ location: 99 }), locations)).toBe('—');
  });
});

describe('sorting', () => {
  const soon = makeTicket({ id: 1, reaction_due_at: hoursFromNow(1), due_at: hoursFromNow(30) });
  const later = makeTicket({ id: 2, status: 'in_progress', due_at: hoursFromNow(5) });
  const finished = makeTicket({ id: 3, status: 'closed', due_at: hoursFromNow(-100) });
  const created = (id: number, h: number) => makeTicket({ id, created_at: hoursFromNow(h) });

  it('“due soonest”: open first, response deadline for new ones, resolution deadline for the rest', () => {
    expect(ids(sortTickets([finished, later, soon], 'due'))).toEqual([1, 2, 3]);
  });
  it('by creation date in both directions', () => {
    const list = [created(1, -5), created(2, -1), created(3, -9)];
    expect(ids(sortTickets(list, 'new'))).toEqual([2, 1, 3]);
    expect(ids(sortTickets(list, 'old'))).toEqual([3, 1, 2]);
  });
  it('the source array is not changed', () => {
    const list = [finished, soon];
    sortTickets(list, 'due');
    expect(ids(list)).toEqual([3, 1]);
  });
});

describe('pagination', () => {
  const list = Array.from({ length: 45 }, (_, i) => i + 1);

  it('the first page', () => {
    expect(paginate(list, 1)).toMatchObject({ pages: 3, from: 1, to: 20, total: 45 });
  });
  it('the last, partial one', () => {
    const p = paginate(list, 3);
    expect(p.items).toHaveLength(5);
    expect(p).toMatchObject({ from: 41, to: 45 });
  });
  it('a page that is too large is clamped', () => {
    expect(paginate(list, 99).page).toBe(3);
  });
  it('an empty list is one empty page', () => {
    expect(paginate([], 1)).toMatchObject({ pages: 1, page: 1, items: [], total: 0 });
  });
});
