import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow, makeMe, makeTicket } from '@/entities/ticket/testing/factories';
import { currentView, viewsFor } from '../views';

const ids = (roles: Parameters<typeof makeMe>[0]) => viewsFor(makeMe(roles)).map(v => v.id);
const count = (
  roles: Parameters<typeof makeMe>[0],
  id: string,
  ...tickets: ReturnType<typeof makeTicket>[]
) => tickets.filter(currentView(viewsFor(makeMe(roles)), id).test).length;

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

describe('подборки по ролям', () => {
  it('у каждой роли свой набор', () => {
    expect(ids(['employee'])).toEqual(['all', 'active', 'closed', 'cancelled']);
    expect(ids(['executor'])).toEqual(['all', 'waiting', 'progress', 'closed', 'cancelled']);
    expect(ids(['admin'])).toEqual([
      'active',
      'unassigned',
      'overdue',
      'progress',
      'done',
      'closed',
      'all',
    ]);
  });
  it('исполнитель с правами администратора видит подборки администратора', () => {
    expect(ids(['admin', 'executor'])[0]).toBe('active');
  });
  it('неизвестная подборка открывает первую', () => {
    expect(currentView(viewsFor(makeMe(['employee'])), 'zzz').id).toBe('all');
  });
});

describe('что попадает в подборки', () => {
  const fresh = makeTicket({ id: 1, status: 'new' });
  const assigned = makeTicket({ id: 2, status: 'assigned', assignee: 5 });
  const working = makeTicket({ id: 3, status: 'in_progress', assignee: 5 });
  const done = makeTicket({ id: 4, status: 'done' });
  const closed = makeTicket({ id: 5, status: 'closed' });
  const cancelled = makeTicket({ id: 6, status: 'cancelled' });
  const late = makeTicket({ id: 7, status: 'in_progress', due_at: hoursFromNow(-3) });
  const all = [fresh, assigned, working, done, closed, cancelled, late];

  it('администратор', () => {
    expect(count(['admin'], 'active', ...all)).toBe(4);
    expect(count(['admin'], 'unassigned', ...all)).toBe(1);
    expect(count(['admin'], 'overdue', ...all)).toBe(1);
    expect(count(['admin'], 'done', ...all)).toBe(1);
    expect(count(['admin'], 'closed', ...all)).toBe(2);
    expect(count(['admin'], 'all', ...all)).toBe(7);
  });
  it('исполнитель: «Новые» — назначенные, но не начатые; «Готово» включает закрытые', () => {
    expect(count(['executor'], 'waiting', ...all)).toBe(1);
    expect(count(['executor'], 'progress', ...all)).toBe(2);
    expect(count(['executor'], 'closed', ...all)).toBe(2);
  });
  it('заявитель', () => {
    expect(count(['employee'], 'active', ...all)).toBe(4);
    expect(count(['employee'], 'cancelled', ...all)).toBe(1);
  });
});
