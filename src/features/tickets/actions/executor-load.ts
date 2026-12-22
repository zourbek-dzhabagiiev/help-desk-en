import { isActive } from '@/shared/config/statuses';
import { plural } from '@/shared/lib/format/format';
import { isOverdue } from '@/entities/ticket/model/sla';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { User } from '@/shared/auth/user';

export interface ExecutorLoad {
  user: User;
  /* В работе сейчас */
  prog: number;
  /* Назначены, но ещё не начаты */
  wait: number;
  over: number;
  total: number;
}

/* Активные исполнители, первым — самый свободный */
export function executorLoad(users: readonly User[], tickets: readonly Ticket[]): ExecutorLoad[] {
  return users
    .filter(u => u.roles.includes('executor') && u.status === 'active')
    .map(user => {
      const mine = tickets.filter(t => String(t.assignee) === String(user.id) && isActive(t));
      return {
        user,
        prog: mine.filter(t => t.status === 'in_progress').length,
        wait: mine.filter(t => t.status !== 'in_progress').length,
        over: mine.filter(isOverdue).length,
        total: mine.length,
      };
    })
    .sort((a, b) => a.total - b.total);
}

export const loadText = ({ prog, wait, over }: ExecutorLoad): string =>
  `${prog} в работе, ${wait} ${plural(wait, 'ждёт', 'ждут', 'ждут')} начала${
    over ? `, ${over} просрочено` : ''
  }`;
