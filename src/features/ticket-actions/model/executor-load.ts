import { isActive } from '@/shared/config';
import { isOverdue, type Ticket } from '@/entities/ticket';
import type { User } from '@/shared/auth';

export interface ExecutorLoad {
  user: User;
  /* In progress right now */
  prog: number;
  /* Assigned but not started yet */
  wait: number;
  over: number;
  total: number;
}

/* Active technicians, the least busy first */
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
  `${prog} in progress, ${wait} waiting to start${over ? `, ${over} overdue` : ''}`;
