import { PRIORITY, type Priority } from '@/shared/config/priority';
import { plural } from '@/shared/lib/format/format';

export const URGENCY: readonly { value: Priority; label: string; hint: string }[] = [
  { value: 'low', label: 'Не горит', hint: 'Можно сделать на неделе' },
  { value: 'normal', label: 'Обычно', hint: 'Мешает, но терпимо' },
  { value: 'high', label: 'Мешает работать', hint: 'Нужно сегодня' },
  { value: 'critical', label: 'Опасно', hint: 'Искрит, течёт, угроза людям или технике' },
];

const hours = (n: number, one: string, few: string, many: string) =>
  `${n} ${plural(n, one, few, many)}`;

/* Сроки по срочности: реакция и выполнение в часах */
export function slaSummary(priority: Priority): { react: string; done: string } {
  const [react, done] = PRIORITY[priority].sla;
  return {
    react: hours(react, 'часа', 'часов', 'часов'),
    done: hours(done, 'час', 'часа', 'часов'),
  };
}
