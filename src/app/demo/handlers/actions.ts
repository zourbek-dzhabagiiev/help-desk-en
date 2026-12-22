import type { NotificationType } from '@/shared/config/notifications';
import {
  isActive,
  isAwaitingAssignee,
  isReadyToStart,
  isWithExecutor,
} from '@/shared/config/statuses';
import { isAdmin } from '@/entities/user/model/roles';
import type { DbTicket } from '../db';
import { deadlines, logEvent, moveTo, notify, type Change } from '../events';
import { invalid, ok, refuse, required, text, type Ctx, type Handler } from '../http';
import { detailDto, findTicket, findUser } from '../views';

interface Action {
  who: (ctx: Ctx, t: DbTicket) => boolean;
  when: (t: DbTicket) => boolean;
  run: (ctx: Ctx, t: DbTicket, change: Change) => void;
  notice: NotificationType;
}

const admin = (ctx: Ctx) => isAdmin(ctx.me);
const worker = (ctx: Ctx, t: DbTicket) => isAdmin(ctx.me) || t.assignee === ctx.me.id;
const owner = (ctx: Ctx, t: DbTicket) => isAdmin(ctx.me) || t.applicant === ctx.me.id;
const isDone = (t: DbTicket) => t.status === 'done';

const reason = (ctx: Ctx) => required(ctx, 'reason', 'Укажите причину');

function setAssignee(change: Change, t: DbTicket, id: number | null): void {
  const name = (userId: number | null) =>
    change.db.users.find(u => u.id === userId)?.full_name ?? null;
  logEvent(change, t, 'assignee_changed', { old_value: name(t.assignee), new_value: name(id) });
  t.assignee = id;
}

const ACTIONS: Record<string, Action> = {
  assign: {
    who: admin,
    when: t => isAwaitingAssignee(t) || t.status === 'assigned',
    notice: 'ticket_assigned',
    run(ctx, t, change) {
      const user = findUser(ctx, Number(ctx.body.assignee_id));
      if (!user.roles.includes('executor') || user.status !== 'active') {
        invalid('assignee_id', 'Выберите действующего исполнителя');
      }
      setAssignee(change, t, user.id);
      t.assigned_at = new Date(ctx.now).toISOString();
      t.reacted_at ??= t.assigned_at;
      if (t.status !== 'assigned') moveTo(change, t, 'assigned');
    },
  },
  start: {
    who: worker,
    when: t => Boolean(t.assignee) && isReadyToStart(t),
    notice: 'ticket_started',
    run: (_ctx, t, change) => moveTo(change, t, 'in_progress'),
  },
  complete: {
    who: worker,
    when: t => t.status === 'in_progress',
    notice: 'ticket_completed',
    run(ctx, t, change) {
      t.resolution = required(ctx, 'resolution', 'Опишите, что сделано');
      t.completed_at = new Date(ctx.now).toISOString();
      moveTo(change, t, 'done');
    },
  },
  reject: {
    who: worker,
    when: t => Boolean(t.assignee) && isWithExecutor(t),
    notice: 'ticket_rejected',
    run(ctx, t, change) {
      const why = reason(ctx);
      setAssignee(change, t, null);
      t.reacted_at = t.assigned_at = null;
      moveTo(change, t, 'new', why);
    },
  },
  confirm: {
    who: owner,
    when: isDone,
    notice: 'ticket_closed',
    run(ctx, t, change) {
      const rating = Number(ctx.body.rating);
      if (!(rating >= 1 && rating <= 5)) invalid('rating', 'Поставьте оценку от 1 до 5');
      t.rating = rating;
      t.closed_at = new Date(ctx.now).toISOString();
      moveTo(change, t, 'closed', text(ctx, 'comment'));
    },
  },
  reopen: {
    who: owner,
    when: t => isDone(t) && t.reopen_count < 1,
    notice: 'ticket_reopened',
    run(ctx, t, change) {
      const why = reason(ctx);
      t.reopen_count += 1;
      t.completed_at = null;
      Object.assign(t, deadlines(t.priority, ctx.now));
      moveTo(change, t, 'reopened', why);
    },
  },
  cancel: {
    who: admin,
    when: isActive,
    notice: 'ticket_cancelled',
    run(ctx, t, change) {
      t.cancel_reason = reason(ctx);
      moveTo(change, t, 'cancelled', t.cancel_reason);
    },
  },
};

export const ACTION_NAMES = Object.keys(ACTIONS);

export const runAction =
  (name: string): Handler =>
  ctx => {
    const action = ACTIONS[name] ?? refuse(404, 'Нет такого действия');
    const t = findTicket(ctx);
    if (!action.who(ctx, t)) refuse(403, 'Недостаточно прав для этого действия.');
    if (!action.when(t)) refuse(409, 'Статус заявки уже изменился. Обновите страницу.');
    const change = { db: ctx.db, now: ctx.now, actor: ctx.me.id };
    action.run(ctx, t, change);
    notify(change, t, action.notice);
    return ok(detailDto(ctx, t));
  };
