import { ADMIN_ROLES, type Role } from '@/shared/config/roles';
import { EXEC_STEPS, type AttachmentKind, type ExecMove } from '@/shared/config/tickets';
import type { Status } from '@/shared/config/statuses';
import { isNotStarted, isReadyToStart, isTerminal, isWithExecutor } from '@/shared/config/statuses';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from './types';

type Viewer = Pick<User, 'id' | 'roles'>;
export type ViewerOrNull = Viewer | null | undefined;
export type ActorRole = 'admin' | 'executor' | 'applicant';

export const hasRole = (me: ViewerOrNull, ...roles: Role[]): boolean =>
  !!me && roles.some(r => me.roles.includes(r));

export function primaryRole(u: ViewerOrNull): Role {
  for (const r of [...ADMIN_ROLES, 'executor', 'employee', 'guest'] as const)
    if (u?.roles.includes(r)) return r;
  return 'guest';
}

/* Три роли: заявитель (employee), исполнитель (executor), администратор (admin).
   Заявитель только подаёт заявки и видит свои; исполнитель видит назначенные ему;
   администратор видит всё, но заявки не создаёт. */
export const isAdmin = (me: ViewerOrNull): boolean => hasRole(me, ...ADMIN_ROLES);
export const isExecutor = (me: ViewerOrNull): boolean => !isAdmin(me) && hasRole(me, 'executor');
export const isApplicant = (me: ViewerOrNull): boolean => !isAdmin(me) && !isExecutor(me);

export const actorRole = (me: ViewerOrNull): ActorRole =>
  isAdmin(me) ? 'admin' : isExecutor(me) ? 'executor' : 'applicant';

export const can = {
  create: isApplicant,
  assign: isAdmin,
  reports: isAdmin,
  users: isAdmin,
  allTickets: isAdmin,
  staff: (me: ViewerOrNull): boolean => isAdmin(me) || isExecutor(me),
  priority: isAdmin,
  notifications: (me: ViewerOrNull): boolean => isAdmin(me) || isExecutor(me),
};

type TicketParties = Pick<Ticket, 'applicant' | 'assignee'>;

export const canSee = (t: TicketParties, me: Me | Viewer): boolean =>
  can.allTickets(me) || (isExecutor(me) ? t.assignee === me.id : t.applicant === me.id);

export const canComment = (t: Pick<Ticket, 'status' | 'applicant' | 'assignee'>, me: Viewer) =>
  !isTerminal(t) && (isAdmin(me) || t.assignee === me.id || t.applicant === me.id);

/* какое действие запускает кнопка статуса исполнителя, или null, если сейчас нельзя */
export function execMove(
  t: Pick<Ticket, 'status' | 'assignee'>,
  key: (typeof EXEC_STEPS)[number]['key'] | Status,
  me: Viewer,
): ExecMove | null {
  if (!isExecutor(me) || t.assignee !== me.id) return null;
  if (key === 'in_progress' && isReadyToStart(t)) return 'start';
  if (key === 'done' && t.status === 'in_progress') return 'complete';
  if (key === 'cancelled' && isWithExecutor(t)) return 'exec_cancel';
  return null;
}

/* какой вид файла этот пользователь может добавить к заявке сейчас */
export function uploadKind(
  t: Pick<Ticket, 'status' | 'applicant' | 'assignee'>,
  me: Viewer,
): AttachmentKind | null {
  if (isTerminal(t)) return null;
  if (isAdmin(me)) {
    if (t.status === 'in_progress') return 'after';
    return isNotStarted(t) ? 'before' : 'extra';
  }
  if (t.assignee === me.id && t.status === 'in_progress') return 'after';
  if (t.applicant === me.id && isNotStarted(t)) return 'before';
  if (hasRole(me, 'dispatcher')) return 'extra';
  return null;
}
