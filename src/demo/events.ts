import { PRIORITY, type Priority } from '@/domain/constants/priority';
import type { HistoryAction, NotificationType } from '@/domain/constants/notifications';
import { STATUS, type Status } from '@/domain/constants/statuses';
import { isAdmin } from '@/domain/permissions';
import { nextId, type Db, type DbEvent, type DbTicket, type DbUser } from './db';

const HOUR = 3600e3;

/* Кто и когда меняет заявку */
export interface Change {
  db: Db;
  now: number;
  actor: number;
}

export function deadlines(priority: Priority, from: number) {
  const [react, done] = PRIORITY[priority].sla;
  return {
    reaction_due_at: new Date(from + react * HOUR).toISOString(),
    due_at: new Date(from + done * HOUR).toISOString(),
  };
}

export function logEvent(
  { db, now, actor }: Change,
  t: DbTicket,
  action: HistoryAction,
  extra: Partial<DbEvent> = {},
): void {
  const created_at = new Date(now).toISOString();
  t.updated_at = created_at;
  t.events.push({
    id: nextId(db),
    created_at,
    actorId: actor,
    action,
    field: null,
    old_value: null,
    new_value: null,
    comment: null,
    is_internal: false,
    ...extra,
  });
}

export function moveTo(change: Change, t: DbTicket, status: Status, comment = ''): void {
  logEvent(change, t, 'status_changed', {
    old_value: STATUS[t.status],
    new_value: STATUS[status],
    comment: comment || null,
  });
  t.status = status;
  t.transitions.push({ to_status: status, comment, created_at: t.updated_at });
}

const watches = (u: DbUser, t: DbTicket): boolean =>
  u.status === 'active' && (isAdmin(u) || u.id === t.assignee || u.id === t.applicant);

/* Уведомление участникам заявки и администраторам, кроме того, кто сделал изменение */
export function notify(
  { db, now, actor }: Change,
  t: DbTicket,
  type: NotificationType,
  internal = false,
): void {
  const author = db.users.find(u => u.id === actor);
  for (const u of db.users) {
    if (u.id === actor || !watches(u, t) || (internal && u.id === t.applicant)) continue;
    db.notifications.push({
      id: nextId(db),
      userId: u.id,
      type,
      ticket: t.id,
      actor_name: author?.full_name ?? '',
      created_at: new Date(now).toISOString(),
      is_read: false,
    });
  }
}
