import type { NotificationPrefsDto } from '@/shared/api/dto';
import { noContent, ok, type Ctx } from '../http';

const mine = (ctx: Ctx) => ctx.db.notifications.filter(n => n.userId === ctx.me.id);

export const list = (ctx: Ctx): Response =>
  ok(
    mine(ctx)
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
      .map(n => {
        const ticket = ctx.db.tickets.find(t => t.id === n.ticket);
        return { ...n, ticket_number: ticket?.number ?? '', title: '', body: ticket?.title ?? '' };
      }),
  );

export const unreadCount = (ctx: Ctx): Response =>
  ok({ unread: mine(ctx).filter(n => !n.is_read).length });

export function markRead(ctx: Ctx): Response {
  const found = mine(ctx).find(n => n.id === Number(ctx.params.id));
  if (found) found.is_read = true;
  return noContent();
}

export function markAllRead(ctx: Ctx): Response {
  for (const n of mine(ctx)) n.is_read = true;
  return noContent();
}

export const prefs = (ctx: Ctx): Response => ok(ctx.me.prefs);

export function patchPrefs(ctx: Ctx): Response {
  ctx.me.prefs = { ...ctx.me.prefs, ...(ctx.body as Partial<NotificationPrefsDto>) };
  return prefs(ctx);
}
