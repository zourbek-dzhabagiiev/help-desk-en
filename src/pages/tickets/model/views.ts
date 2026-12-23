import {
  isActive,
  isAwaitingAssignee,
  isFinished,
  isReadyToStart,
  isTerminal,
} from '@/shared/config';
import { isAdmin, isExecutor, type ViewerOrNull } from '@/entities/user';
import { isOverdue, isReactOverdue, type Ticket } from '@/entities/ticket';

export interface ListView {
  id: string;
  label: string;
  test: (t: Ticket) => boolean;
}

const all = () => true;
const cancelled = (t: Ticket) => t.status === 'cancelled';
const inProgress = (t: Ticket) => t.status === 'in_progress';

const EMPLOYEE_VIEWS: readonly ListView[] = [
  { id: 'all', label: 'All mine', test: all },
  { id: 'active', label: 'In progress', test: isActive },
  { id: 'closed', label: 'Completed', test: isFinished },
  { id: 'cancelled', label: 'Canceled', test: cancelled },
];

const EXECUTOR_VIEWS: readonly ListView[] = [
  { id: 'all', label: 'All', test: all },
  { id: 'waiting', label: 'New', test: isReadyToStart },
  { id: 'progress', label: 'In progress', test: inProgress },
  { id: 'closed', label: 'Done', test: isFinished },
  { id: 'cancelled', label: 'Canceled', test: cancelled },
];

const STAFF_VIEWS: readonly ListView[] = [
  { id: 'active', label: 'Open', test: isActive },
  { id: 'unassigned', label: 'Unassigned', test: isAwaitingAssignee },
  { id: 'overdue', label: 'Overdue', test: t => isOverdue(t) || isReactOverdue(t) },
  { id: 'progress', label: 'In progress', test: inProgress },
  { id: 'done', label: 'Awaiting closure', test: t => t.status === 'done' },
  { id: 'closed', label: 'Closed', test: isTerminal },
  { id: 'all', label: 'All', test: all },
];

export function viewsFor(me: ViewerOrNull): readonly ListView[] {
  if (isAdmin(me)) return STAFF_VIEWS;
  return isExecutor(me) ? EXECUTOR_VIEWS : EMPLOYEE_VIEWS;
}

/* An unknown view in the URL opens the first one */
export function currentView(views: readonly ListView[], id: string): ListView {
  const found = views.find(v => v.id === id) ?? views[0];
  if (!found) throw new Error('The role has no ticket views');
  return found;
}
