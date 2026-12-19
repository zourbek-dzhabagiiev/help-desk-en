import {
  isActive,
  isAwaitingAssignee,
  isFinished,
  isReadyToStart,
  isTerminal,
} from '@/domain/constants/statuses';
import { isAdmin, isExecutor, type ViewerOrNull } from '@/domain/permissions';
import { isOverdue, isReactOverdue } from '@/domain/sla';
import type { Ticket } from '@/domain/types';

export interface ListView {
  id: string;
  label: string;
  test: (t: Ticket) => boolean;
}

const all = () => true;
const cancelled = (t: Ticket) => t.status === 'cancelled';
const inProgress = (t: Ticket) => t.status === 'in_progress';

const EMPLOYEE_VIEWS: readonly ListView[] = [
  { id: 'all', label: 'Все мои', test: all },
  { id: 'active', label: 'В работе', test: isActive },
  { id: 'closed', label: 'Выполненные', test: isFinished },
  { id: 'cancelled', label: 'Отменённые', test: cancelled },
];

const EXECUTOR_VIEWS: readonly ListView[] = [
  { id: 'all', label: 'Все', test: all },
  { id: 'waiting', label: 'Новые', test: isReadyToStart },
  { id: 'progress', label: 'В работе', test: inProgress },
  { id: 'closed', label: 'Готово', test: isFinished },
  { id: 'cancelled', label: 'Отмена', test: cancelled },
];

const STAFF_VIEWS: readonly ListView[] = [
  { id: 'active', label: 'Открытые', test: isActive },
  { id: 'unassigned', label: 'Без исполнителя', test: isAwaitingAssignee },
  { id: 'overdue', label: 'Просроченные', test: t => isOverdue(t) || isReactOverdue(t) },
  { id: 'progress', label: 'В работе', test: inProgress },
  { id: 'done', label: 'Ждут закрытия', test: t => t.status === 'done' },
  { id: 'closed', label: 'Закрытые', test: isTerminal },
  { id: 'all', label: 'Все', test: all },
];

export function viewsFor(me: ViewerOrNull): readonly ListView[] {
  if (isAdmin(me)) return STAFF_VIEWS;
  return isExecutor(me) ? EXECUTOR_VIEWS : EMPLOYEE_VIEWS;
}

/* Неизвестная подборка в адресе открывает первую, как в старой версии */
export function currentView(views: readonly ListView[], id: string): ListView {
  const found = views.find(v => v.id === id) ?? views[0];
  if (!found) throw new Error('У роли нет подборок заявок');
  return found;
}
