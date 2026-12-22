import type { EXEC_STEPS, AttachmentKind, ExecMove } from '@/shared/config/tickets';
import type { Status } from '@/shared/config/statuses';
import { isNotStarted, isReadyToStart, isTerminal, isWithExecutor } from '@/shared/config/statuses';
import type { Me } from '@/shared/auth/user';
import { can, hasRole, isAdmin, isExecutor, type Viewer } from '@/entities/user/model/roles';
import type { Ticket } from './ticket';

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
