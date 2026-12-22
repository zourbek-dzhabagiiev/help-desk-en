import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow } from '@/entities/ticket/testing/factories';
import type { AppNotification } from '@/shared/api/notifications/notification';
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

describe('группировка по дням', () => {
  it('сегодня и вчера подписаны словами, остальные — датой', () => {
    const groups = groupByDay([note(1, -1), note(2, -2), note(3, -20), note(4, -24 * 5)]);
    expect(groups.map(g => g.label)).toEqual(['Сегодня', 'Вчера', expect.stringMatching(/дек/)]);
    expect(groups.map(g => g.items.map(n => n.id))).toEqual([[1, 2], [3], [4]]);
  });

  it('порядок внутри дня сохраняется', () => {
    const [today] = groupByDay([note(2, -1), note(1, -3)]);
    expect(today?.items.map(n => n.id)).toEqual([2, 1]);
  });

  it('пустой список — нет групп', () => {
    expect(groupByDay([])).toEqual([]);
  });

  it('ограничивает ленту заданным числом', () => {
    const many = Array.from({ length: 10 }, (_, i) => note(i, -1));
    expect(groupByDay(many, 3).flatMap(g => g.items)).toHaveLength(3);
  });
});

describe('фильтр', () => {
  const list = [note(1, -1, { read: true }), note(2, -2)];

  it('«Непрочитанные» оставляют только непрочитанные', () => {
    expect(applyFilter(list, 'unread').map(n => n.id)).toEqual([2]);
    expect(applyFilter(list, 'all')).toHaveLength(2);
  });

  it('любое значение, кроме unread, — все', () => {
    expect(parseFilter('unread')).toBe('unread');
    expect(parseFilter('x')).toBe('all');
    expect(parseFilter(null)).toBe('all');
  });
});

describe('тексты уведомлений', () => {
  it('заголовок с сервера главнее текста типа', () => {
    expect(notificationText({ title: 'Свой', type: 'ticket_started' })).toBe('Свой');
    expect(notificationText({ title: '', type: 'ticket_started' })).toBe(
      'Исполнитель начал работу',
    );
  });

  it('у назначения без заголовка берётся название типа', () => {
    expect(notificationText({ title: '', type: 'ticket_assigned' })).toBe('Назначен исполнитель');
  });

  it('значок неизвестного типа — колокольчик', () => {
    expect(notificationIcon('ticket_closed')).toBe('shield');
    expect(notificationIcon('что-то_новое' as never)).toBe('bell');
  });
});
