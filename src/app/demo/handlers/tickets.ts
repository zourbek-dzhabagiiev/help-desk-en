import { PRIORITY, type Priority } from '@/shared/config';
import { canSee } from '@/entities/ticket';
import { can, isApplicant } from '@/entities/user';
import { nextTicketId, type DbTicket } from '../db';
import { deadlines, logEvent, notify } from '../events';
import { invalid, ok, refuse, required, text, type Ctx } from '../http';
import { CATEGORIES, LOCATIONS } from '../seed/refs';
import { detailDto, findTicket, listDto, userRef } from '../views';

const MIN_TITLE = 5;

export const list = (ctx: Ctx): Response =>
  ok(
    ctx.db.tickets
      .filter(t => canSee(t, ctx.me))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(t => listDto(ctx, t)),
  );

export const get = (ctx: Ctx): Response => ok(detailDto(ctx, findTicket(ctx)));

export function byNumber(ctx: Ctx): Response {
  const t = ctx.db.tickets.find(x => x.number === ctx.params.number && canSee(x, ctx.me));
  return t ? ok(detailDto(ctx, t)) : refuse(404, 'Ticket not found');
}

function title(ctx: Ctx): string {
  const value = text(ctx, 'title');
  return value.length >= MIN_TITLE
    ? value
    : invalid('title', 'Subject must be at least 5 characters');
}

function location(ctx: Ctx): number {
  const id = Number(ctx.body.location);
  return LOCATIONS.some(l => l.id === id) ? id : invalid('location', 'Select a room');
}

function category(ctx: Ctx): number | null {
  const raw = ctx.body.category;
  if (raw === null || raw === undefined) return null;
  const id = Number(raw);
  return CATEGORIES.some(c => c.id === id) ? id : invalid('category', 'No such category');
}

export function create(ctx: Ctx): Response {
  if (!can.create(ctx.me)) refuse(403, 'Only requesters can create tickets.');
  const id = nextTicketId(ctx.db);
  const now = new Date(ctx.now).toISOString();
  const t: DbTicket = {
    id,
    number: `${new Date(ctx.now).getFullYear()}-${String(id).padStart(5, '0')}`,
    title: title(ctx),
    description: required(ctx, 'description', 'Describe the problem'),
    status: 'new',
    priority: 'normal',
    category: category(ctx),
    location: location(ctx),
    location_detail: text(ctx, 'location_detail'),
    applicant: ctx.me.id,
    assignee: null,
    created_at: now,
    ...deadlines('normal', ctx.now),
    reacted_at: null,
    assigned_at: null,
    completed_at: null,
    closed_at: null,
    updated_at: now,
    resolution: '',
    rating: null,
    reopen_count: 0,
    cancel_reason: '',
    comments: [],
    files: [],
    links: [],
    events: [],
    transitions: [],
  };
  ctx.db.tickets.push(t);
  const change = { db: ctx.db, now: ctx.now, actor: ctx.me.id };
  logEvent(change, t, 'created');
  notify(change, t, 'ticket_created');
  return ok(detailDto(ctx, t), 201);
}

const isPriority = (v: string): v is Priority => Object.hasOwn(PRIORITY, v);

/* Editable fields: how to validate the new value, and the label for the history */
const EDITABLE = {
  title: { label: 'Subject', read: title },
  description: {
    label: 'Description',
    read: (c: Ctx) => required(c, 'description', 'Enter a description'),
  },
  location: { label: 'Room', read: location },
  location_detail: { label: 'Location details', read: (c: Ctx) => text(c, 'location_detail') },
  category: { label: 'Category', read: category },
  priority: {
    label: 'Priority',
    read: (c: Ctx) => {
      const value = text(c, 'priority');
      return isPriority(value) ? value : invalid('priority', 'No such priority');
    },
  },
};

export function edit(ctx: Ctx): Response {
  const t = findTicket(ctx);
  if (!can.assign(ctx.me)) refuse(403, 'Only an administrator can edit a ticket.');
  const keys = (Object.keys(EDITABLE) as (keyof typeof EDITABLE)[]).filter(k => k in ctx.body);
  const patch = Object.fromEntries(keys.map(k => [k, EDITABLE[k].read(ctx)]));
  const change = { db: ctx.db, now: ctx.now, actor: ctx.me.id };
  for (const key of keys) {
    logEvent(change, t, 'field_changed', { field: EDITABLE[key].label });
  }
  if (patch.priority && patch.priority !== t.priority) {
    Object.assign(t, deadlines(patch.priority as Priority, Date.parse(t.created_at)));
  }
  Object.assign(t, patch);
  notify(change, t, 'ticket_changed');
  return ok(detailDto(ctx, t));
}

export function history(ctx: Ctx): Response {
  const t = findTicket(ctx);
  const hidden = isApplicant(ctx.me);
  const events = t.events
    .filter(e => !hidden || !e.is_internal)
    .map(({ actorId, ...e }) => ({
      ...e,
      actor: userRef(ctx, actorId),
      /* the technician’s name is hidden from the requester in the history too */
      new_value:
        hidden && e.action === 'assignee_changed' && e.new_value ? 'Technician' : e.new_value,
      old_value:
        hidden && e.action === 'assignee_changed' && e.old_value ? 'Technician' : e.old_value,
    }));
  return ok(events);
}
