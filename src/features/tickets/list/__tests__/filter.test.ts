import { describe, expect, it } from 'vitest';
import { hoursFromNow, makeTicket } from '@/entities/ticket/testing/factories';
import type { Category, Location } from '@/entities/ticket/model/ticket';
import { filterTickets, paginate, sortTickets } from '../filter';
import { placeOf } from '@/entities/ticket/lib/labels';
import { parseListQuery } from '../query';

const locations: Location[] = [
  { id: 1, building: 'A', floor: 1, zone: 'wc', name: 'Санузел А1', active: true },
  { id: 2, building: 'B', floor: 2, zone: 'cluster', name: 'Кластер Б2', active: true },
];
const categories: Category[] = [
  { id: 10, name: 'Сантехника', parent: null, active: true },
  { id: 11, name: 'Протечка', parent: 10, active: true },
  { id: 20, name: 'Свет', parent: null, active: true },
];
const refs = { locations, categories };
const query = (s: string) => parseListQuery(new URLSearchParams(s));

const a = makeTicket({ id: 1, number: 'T-00001', title: 'Течёт кран', location: 1, category: 11 });
const b = makeTicket({
  id: 2,
  number: 'T-00002',
  title: 'Не горит лампа',
  location: 2,
  category: 20,
  priority: 'high',
  assignee: 7,
});
const ids = (list: { id: number }[]) => list.map(t => t.id);

describe('фильтры списка', () => {
  it('без условий остаются все', () => {
    expect(ids(filterTickets([a, b], query(''), refs))).toEqual([1, 2]);
  });
  it('поиск по номеру, теме и помещению без учёта регистра', () => {
    expect(ids(filterTickets([a, b], query('q=КРАН'), refs))).toEqual([1]);
    expect(ids(filterTickets([a, b], query('q=00002'), refs))).toEqual([2]);
    expect(ids(filterTickets([a, b], query('q=кластер'), refs))).toEqual([2]);
  });
  it('приоритет, корпус и исполнитель', () => {
    expect(ids(filterTickets([a, b], query('prio=high'), refs))).toEqual([2]);
    expect(ids(filterTickets([a, b], query('bld=A'), refs))).toEqual([1]);
    expect(ids(filterTickets([a, b], query('asg=7'), refs))).toEqual([2]);
    expect(ids(filterTickets([a, b], query('asg=none'), refs))).toEqual([1]);
  });
  it('категория сравнивается по корневой: подкатегория входит в раздел', () => {
    expect(ids(filterTickets([a, b], query('cat=10'), refs))).toEqual([1]);
  });
  it('условия складываются', () => {
    expect(ids(filterTickets([a, b], query('bld=B&prio=low'), refs))).toEqual([]);
  });
});

describe('помещение заявки', () => {
  it('берётся из справочника, иначе из заявки, иначе прочерк', () => {
    expect(placeOf(a, locations)).toBe('Санузел А1');
    expect(placeOf(makeTicket({ location: 99, location_name: 'Склад' }), locations)).toBe('Склад');
    expect(placeOf(makeTicket({ location: 99 }), locations)).toBe('—');
  });
});

describe('сортировка', () => {
  const soon = makeTicket({ id: 1, reaction_due_at: hoursFromNow(1), due_at: hoursFromNow(30) });
  const later = makeTicket({ id: 2, status: 'in_progress', due_at: hoursFromNow(5) });
  const finished = makeTicket({ id: 3, status: 'closed', due_at: hoursFromNow(-100) });
  const created = (id: number, h: number) => makeTicket({ id, created_at: hoursFromNow(h) });

  it('«горящие»: открытые вперёд, у новых срок реакции, у остальных срок выполнения', () => {
    expect(ids(sortTickets([finished, later, soon], 'due'))).toEqual([1, 2, 3]);
  });
  it('по дате создания в обе стороны', () => {
    const list = [created(1, -5), created(2, -1), created(3, -9)];
    expect(ids(sortTickets(list, 'new'))).toEqual([2, 1, 3]);
    expect(ids(sortTickets(list, 'old'))).toEqual([3, 1, 2]);
  });
  it('исходный массив не меняется', () => {
    const list = [finished, soon];
    sortTickets(list, 'due');
    expect(ids(list)).toEqual([3, 1]);
  });
});

describe('постраничный вывод', () => {
  const list = Array.from({ length: 45 }, (_, i) => i + 1);

  it('первая страница', () => {
    expect(paginate(list, 1)).toMatchObject({ pages: 3, from: 1, to: 20, total: 45 });
  });
  it('последняя неполная', () => {
    const p = paginate(list, 3);
    expect(p.items).toHaveLength(5);
    expect(p).toMatchObject({ from: 41, to: 45 });
  });
  it('слишком большая страница подрезается', () => {
    expect(paginate(list, 99).page).toBe(3);
  });
  it('пустой список — одна пустая страница', () => {
    expect(paginate([], 1)).toMatchObject({ pages: 1, page: 1, items: [], total: 0 });
  });
});
