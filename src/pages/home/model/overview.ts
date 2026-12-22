import { isAwaitingAssignee } from '@/shared/config/statuses';
import { isOverdue, isReactOverdue } from '@/entities/ticket/model/sla';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { User } from '@/shared/auth/user';
import { executorLoad, type ExecutorLoad } from '@/features/ticket-actions/model/executor-load';

export interface Overview {
  /* Ждут исполнителя, самые срочные по реакции — первыми */
  queue: Ticket[];
  reactOver: Ticket[];
  /* Просрочено выполнение; заявки без исполнителя считаются в очереди */
  over: Ticket[];
  inProgress: Ticket[];
  pending: User[];
  load: ExecutorLoad[];
  maxLoad: number;
}

/* Минимальная шкала нагрузки: один исполнитель с одной заявкой не растягивается на всю ширину */
const MIN_SCALE = 4;
const WARN_AT = 4;

/* Без срока реакции заявка уходит в конец очереди */
const reactionKey = (t: Ticket): string => t.reaction_due_at ?? '\uffff';

export function buildOverview(tickets: readonly Ticket[], users: readonly User[]): Overview {
  const queue = tickets
    .filter(isAwaitingAssignee)
    .sort((a, b) => reactionKey(a).localeCompare(reactionKey(b)));
  const load = executorLoad(users, tickets);
  return {
    queue,
    reactOver: queue.filter(isReactOverdue),
    over: tickets.filter(t => isOverdue(t) && !isAwaitingAssignee(t)),
    inProgress: tickets.filter(t => t.status === 'in_progress'),
    pending: users.filter(u => u.status === 'pending_approval'),
    load,
    maxLoad: Math.max(MIN_SCALE, ...load.map(x => x.total)),
  };
}

export function greeting(hour: number): string {
  if (hour < 5) return 'Доброй ночи';
  if (hour < 12) return 'Доброе утро';
  if (hour < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export type LoadTone = 'bad' | 'warn' | '';

export function loadTone({ over, total }: Pick<ExecutorLoad, 'over' | 'total'>): LoadTone {
  if (over) return 'bad';
  return total >= WARN_AT ? 'warn' : '';
}

export const loadWidth = (total: number, max: number): number =>
  Math.max(MIN_SCALE, (total / max) * 100);
