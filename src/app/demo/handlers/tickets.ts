import { PRIORITY, type Priority } from '@/shared/config/priority';
import { canSee } from '@/entities/ticket/model/permissions';
import { can, isApplicant } from '@/entities/user/model/roles';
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
  return t ? ok(detailDto(ctx, t)) : refuse(404, 'Заявка не найдена');
}

function title(ctx: Ctx): string {
  const value = text(ctx, 'title');
  return value.length >= MIN_TITLE ? value : invalid('title', 'Тема — не короче 5 символов');
}

function location(ctx: Ctx): number {
  const id = Number(ctx.body.location);
  return LOCATIONS.some(l => l.id === id) ? id : invalid('location', 'Выберите помещение');
}

function category(ctx: Ctx): number | null {
  const raw = ctx.body.category;
  if (raw === null || raw === undefined) return null;
  const id = Number(raw);
  return CATEGORIES.some(c => c.id === id) ? id : invalid('category', 'Нет такой категории');
}

export function create(ctx: Ctx): Response {
  if (!can.create(ctx.me)) refuse(403, 'Заявки создают только заявители.');
  const id = nextTicketId(ctx.db);
  const now = new Date(ctx.now).toISOString();
  const t: DbTicket = {
    id,
    number: `${new Date(ctx.now).getFullYear()}-${String(id).padStart(5, '0')}`,
    title: title(ctx),
    description: required(ctx, 'description', 'Опишите проблему'),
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

/* Изменяемые поля: проверка новой версии и подпись для журнала */
const EDITABLE = {
  title: { label: 'Тема', read: title },
  description: { label: 'Описание', read: (c: Ctx) => required(c, 'description', 'Опишите') },
  location: { label: 'Помещение', read: location },
  location_detail: { label: 'Уточнение места', read: (c: Ctx) => text(c, 'location_detail') },
  category: { label: 'Категория', read: category },
  priority: {
    label: 'Срочность',
    read: (c: Ctx) => {
      const value = text(c, 'priority');
      return isPriority(value) ? value : invalid('priority', 'Нет такой срочности');
    },
  },
};

export function edit(ctx: Ctx): Response {
  const t = findTicket(ctx);
  if (!can.assign(ctx.me)) refuse(403, 'Менять заявку может только администратор.');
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
      /* имя исполнителя заявителю не показываем и в журнале */
      new_value:
        hidden && e.action === 'assignee_changed' && e.new_value ? 'Исполнитель' : e.new_value,
      old_value:
        hidden && e.action === 'assignee_changed' && e.old_value ? 'Исполнитель' : e.old_value,
    }));
  return ok(events);
}
