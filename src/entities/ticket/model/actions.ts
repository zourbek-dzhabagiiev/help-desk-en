import {
  isActive,
  isAwaitingAssignee,
  isReadyToStart,
  isWithExecutor,
  type Status,
} from '@/shared/config/statuses';
import type { ActionKey } from '@/shared/config/tickets';
import { actorRole, type ActorRole } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from './ticket';

export interface TicketAction {
  key: ActionKey;
  label: string;
  icon: string;
  primary?: boolean;
  danger?: boolean;
}

interface ActionRule {
  role: ActorRole;
  when: (t: Ticket, me: Me) => boolean;
  action: TicketAction;
}

const hasStatus = (status: Status) => (t: Ticket) => t.status === status;
const isDone = hasStatus('done');
const canReopen = (t: Ticket) => t.reopen_count < 1;
const isMine = (t: Ticket, me: Me) => t.applicant === me.id;

export const ACTIONS: readonly ActionRule[] = [
  {
    role: 'applicant',
    when: (t, me) => isMine(t, me) && isDone(t),
    action: { key: 'confirm', label: 'Принять работу', icon: 'star', primary: true },
  },
  {
    role: 'applicant',
    when: (t, me) => isMine(t, me) && isDone(t) && canReopen(t),
    action: { key: 'reopen', label: 'Переоткрыть', icon: 'rotate-ccw' },
  },
  {
    role: 'admin',
    when: isAwaitingAssignee,
    action: { key: 'assign', label: 'Назначить исполнителя', icon: 'user-plus', primary: true },
  },
  {
    role: 'admin',
    when: hasStatus('assigned'),
    action: { key: 'assign', label: 'Переназначить', icon: 'user-plus' },
  },
  {
    role: 'admin',
    when: t => Boolean(t.assignee) && isReadyToStart(t),
    action: { key: 'start', label: 'Взять в работу', icon: 'play', primary: true },
  },
  {
    role: 'admin',
    when: hasStatus('in_progress'),
    action: { key: 'complete', label: 'Завершить работы', icon: 'check', primary: true },
  },
  {
    role: 'admin',
    when: isDone,
    action: { key: 'confirm', label: 'Принять и оценить', icon: 'star', primary: true },
  },
  {
    role: 'admin',
    when: t => isDone(t) && canReopen(t),
    action: { key: 'reopen', label: 'Переоткрыть', icon: 'rotate-ccw' },
  },
  {
    role: 'admin',
    when: t => Boolean(t.assignee) && isWithExecutor(t),
    action: { key: 'reject', label: 'Отказаться от заявки', icon: 'arrow-left' },
  },
  {
    role: 'admin',
    when: isActive,
    action: { key: 'edit', label: 'Изменить заявку', icon: 'pencil' },
  },
  {
    role: 'admin',
    when: () => true,
    action: { key: 'link', label: 'Связать с заявкой', icon: 'link' },
  },
  {
    role: 'admin',
    when: isActive,
    action: { key: 'cancel', label: 'Отменить заявку', icon: 'ban', danger: true },
  },
];

export const actionsFor = (t: Ticket, me: Me): TicketAction[] => {
  const role = actorRole(me);
  return ACTIONS.filter(a => a.role === role && a.when(t, me)).map(a => ({ ...a.action }));
};
