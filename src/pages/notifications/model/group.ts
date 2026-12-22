import { dateShort, dayDiff } from '@/shared/lib/format/format';
import type { AppNotification } from '@/shared/api/notifications/notification';

export type NotificationFilter = 'all' | 'unread';

export interface DayGroup {
  label: string;
  items: AppNotification[];
}

/* Больше в ленту не выводим: старые уведомления уже не требуют реакции */
export const FEED_LIMIT = 80;

export const parseFilter = (value: string | null): NotificationFilter =>
  value === 'unread' ? 'unread' : 'all';

export function dayLabel(iso: string): string {
  const diff = dayDiff(iso);
  if (diff === 0) return 'Сегодня';
  return diff === -1 ? 'Вчера' : dateShort(iso);
}

export const applyFilter = (
  list: readonly AppNotification[],
  filter: NotificationFilter,
): AppNotification[] => (filter === 'unread' ? list.filter(n => !n.read) : [...list]);

/* Уведомления идут от новых к старым; новая группа начинается там, где меняется подпись дня */
export function groupByDay(list: readonly AppNotification[], limit = FEED_LIMIT): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const n of list.slice(0, limit)) {
    const label = dayLabel(n.at);
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(n);
    else groups.push({ label, items: [n] });
  }
  return groups;
}
