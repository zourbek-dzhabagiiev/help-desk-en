import { isAwaitingAssignee } from '@/shared/config';
import { isOverdue, isReactOverdue, type Ticket } from '@/entities/ticket';
import type { User } from '@/shared/auth';
import { executorLoad, type ExecutorLoad } from '@/features/ticket-actions';

export interface Overview {
  /* Waiting for a technician, most urgent by response first */
  queue: Ticket[];
  reactOver: Ticket[];
  /* Overdue resolution; unassigned tickets are counted in the queue */
  over: Ticket[];
  inProgress: Ticket[];
  pending: User[];
  load: ExecutorLoad[];
  maxLoad: number;
}

/* Minimum workload scale: one technician with one ticket doesn’t stretch to full width */
const MIN_SCALE = 4;
const WARN_AT = 4;

/* A ticket without a response deadline goes to the end of the queue */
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
  if (hour < 5) return 'Good evening';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export type LoadTone = 'bad' | 'warn' | '';

export function loadTone({ over, total }: Pick<ExecutorLoad, 'over' | 'total'>): LoadTone {
  if (over) return 'bad';
  return total >= WARN_AT ? 'warn' : '';
}

export const loadWidth = (total: number, max: number): number =>
  Math.max(MIN_SCALE, (total / max) * 100);
