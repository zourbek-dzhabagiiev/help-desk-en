import type { SlaBucket } from '@/shared/api/reports-model';
import type { DbTicket } from '../db';
import { ok, type Ctx } from '../http';
import { categoryName, locationName } from '../views';
import { CATEGORIES } from '../seed/refs';

const HOUR = 3600e3;

export function selected(ctx: Ctx): DbTicket[] {
  const from = ctx.query.get('date_from');
  if (!from) return ctx.db.tickets;
  return ctx.db.tickets.filter(t => new Date(t.created_at).toLocaleDateString('sv-SE') >= from);
}

const average = (values: number[]): number | null =>
  values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null;

const ratings = (tickets: DbTicket[]) => tickets.flatMap(t => t.rating ?? []);

const countBy = <K extends string>(tickets: DbTicket[], key: (t: DbTicket) => K) =>
  tickets.reduce<Partial<Record<K, number>>>((acc, t) => {
    acc[key(t)] = (acc[key(t)] ?? 0) + 1;
    return acc;
  }, {});

const isOpen = (t: DbTicket) => !['closed', 'cancelled'].includes(t.status);

export function summary(ctx: Ctx): Response {
  const tickets = selected(ctx);
  return ok({
    total: tickets.length,
    open: tickets.filter(isOpen).length,
    by_status: countBy(tickets, t => t.status),
    by_priority: countBy(tickets, t => t.priority),
    avg_rating: average(ratings(tickets)),
    avg_resolution_hours: average(
      tickets.flatMap(t =>
        t.completed_at ? [(Date.parse(t.completed_at) - Date.parse(t.created_at)) / HOUR] : [],
      ),
    ),
  });
}

/* Оцениваем только то, что уже решено: сделано или срок прошёл */
function bucket(
  tickets: DbTicket[],
  now: number,
  doneAt: (t: DbTicket) => string | null,
  due: (t: DbTicket) => string,
): SlaBucket {
  const judged = tickets.filter(
    t => t.status !== 'cancelled' && (doneAt(t) || Date.parse(due(t)) < now),
  );
  const onTime = judged.filter(t => {
    const done = doneAt(t);
    return done !== null && done <= due(t);
  }).length;
  return {
    total: judged.length,
    on_time: onTime,
    on_time_percent: judged.length ? Math.round((onTime / judged.length) * 100) : null,
  };
}

export function sla(ctx: Ctx): Response {
  const tickets = selected(ctx);
  return ok({
    reaction: bucket(
      tickets,
      ctx.now,
      t => t.reacted_at,
      t => t.reaction_due_at,
    ),
    completion: bucket(
      tickets,
      ctx.now,
      t => t.completed_at,
      t => t.due_at,
    ),
  });
}

const overdue = (ctx: Ctx, t: DbTicket): boolean =>
  t.status !== 'cancelled' &&
  (t.completed_at ? t.completed_at > t.due_at : Date.parse(t.due_at) < ctx.now);

const rootName = (id: number | null): string => {
  const found = CATEGORIES.find(c => c.id === id);
  return categoryName(found?.parent ?? id);
};

export function categories(ctx: Ctx): Response {
  const tickets = selected(ctx);
  const rows = Object.entries(countBy(tickets, t => rootName(t.category)));
  return ok(
    rows.map(([category, count]) => ({
      category,
      tickets: count,
      overdue: tickets.filter(t => rootName(t.category) === category && overdue(ctx, t)).length,
    })),
  );
}

export function locations(ctx: Ctx): Response {
  const rows = Object.entries(countBy(selected(ctx), t => locationName(t.location)));
  return ok(
    rows
      .map(([location, count]) => ({ location, tickets: count ?? 0 }))
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, 8),
  );
}

export function executors(ctx: Ctx): Response {
  const tickets = selected(ctx);
  const workers = ctx.db.users.filter(u => u.roles.includes('executor'));
  return ok(
    workers.map(u => {
      const own = tickets.filter(t => t.assignee === u.id);
      return {
        full_name: u.full_name,
        email: u.email,
        assigned: own.length,
        in_progress: own.filter(t => t.status === 'in_progress').length,
        closed: own.filter(t => t.status === 'closed').length,
        overdue: own.filter(t => overdue(ctx, t)).length,
        avg_rating: average(ratings(own)),
      };
    }),
  );
}
