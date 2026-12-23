import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow } from '@/entities/ticket/testing';
import type { AppNotification } from '@/shared/api';
import { notificationIcon, notificationText } from '../copy';
import { applyFilter, groupByDay, parseFilter } from '../group';

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

const note = (id: number, hours: number, over: Partial<AppNotification> = {}): AppNotification => ({
  id,
  user: 10,
  type: 'ticket_created',
  ticket: id,
  number: `T-${id}`,
  title: '',
  body: '',
  actor: '',
  at: hoursFromNow(hours),
  read: false,
  ...over,
});

describe('grouping by day', () => {
  it('today and yesterday are labeled with words, the rest with a date', () => {
    const groups = groupByDay([note(1, -1), note(2, -2), note(3, -20), note(4, -24 * 5)]);
    expect(groups.map(g => g.label)).toEqual([
      'Today',
      'Yesterday',
      expect.stringMatching(/^Dec \d{1,2}$/),
    ]);
    expect(groups.map(g => g.items.map(n => n.id))).toEqual([[1, 2], [3], [4]]);
  });

  it('order within a day is kept', () => {
    const [today] = groupByDay([note(2, -1), note(1, -3)]);
    expect(today?.items.map(n => n.id)).toEqual([2, 1]);
  });

  it('an empty list gives no groups', () => {
    expect(groupByDay([])).toEqual([]);
  });

  it('limits the feed to the given number', () => {
    const many = Array.from({ length: 10 }, (_, i) => note(i, -1));
    expect(groupByDay(many, 3).flatMap(g => g.items)).toHaveLength(3);
  });
});

describe('filter', () => {
  const list = [note(1, -1, { read: true }), note(2, -2)];

  it('“Unread” keeps only unread ones', () => {
    expect(applyFilter(list, 'unread').map(n => n.id)).toEqual([2]);
    expect(applyFilter(list, 'all')).toHaveLength(2);
  });

  it('any value other than unread means all', () => {
    expect(parseFilter('unread')).toBe('unread');
    expect(parseFilter('x')).toBe('all');
    expect(parseFilter(null)).toBe('all');
  });
});

describe('notification texts', () => {
  it('the server title takes precedence over the type text', () => {
    expect(notificationText({ title: 'Custom', type: 'ticket_started' })).toBe('Custom');
    expect(notificationText({ title: '', type: 'ticket_started' })).toBe(
      'The technician started work',
    );
  });

  it('an assignment without a title uses the type name', () => {
    expect(notificationText({ title: '', type: 'ticket_assigned' })).toBe('Technician assigned');
  });

  it('an unknown type gets the bell icon', () => {
    expect(notificationIcon('ticket_closed')).toBe('shield');
    expect(notificationIcon('something_new' as never)).toBe('bell');
  });
});
