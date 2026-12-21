import { PRIORITY } from '@/domain/constants/priority';
import { isAwaitingAssignee, isFinished } from '@/domain/constants/statuses';
import { nextId, nextTicketId, type Db, type DbTicket, type DbUser } from '../db';
import { deadlines, logEvent, moveTo, notify } from '../events';
import { TICKETS, type TicketSpec } from './tickets';
import { seedUsers } from './users';

const HOUR = 3600e3;
const ADMIN_ID = 3;

const at = (ms: number): string => new Date(ms).toISOString();

function draft(db: Db, spec: TicketSpec, created: number): DbTicket {
  const id = nextTicketId(db);
  return {
    id,
    number: `${new Date(created).getFullYear()}-${String(id).padStart(5, '0')}`,
    title: spec.title,
    description: spec.text,
    status: 'new',
    priority: spec.priority,
    category: spec.category,
    location: spec.location,
    location_detail: spec.detail ?? '',
    applicant: spec.by,
    assignee: null,
    created_at: at(created),
    ...deadlines(spec.priority, created),
    reacted_at: null,
    assigned_at: null,
    completed_at: null,
    closed_at: null,
    updated_at: at(created),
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
}

/* Проводит заявку по тем же шагам, что и действия в интерфейсе, расставляя время в прошлом */
function advance(db: Db, t: DbTicket, spec: TicketSpec, created: number, now: number): void {
  const [react] = PRIORITY[spec.priority].sla;
  const assignedAt = Math.min(created + react * HOUR * 0.5, (created + now) / 2);
  const admin = { db, now: assignedAt, actor: ADMIN_ID };
  if (spec.to && spec.status !== 'cancelled') {
    t.assignee = spec.to;
    t.reacted_at = t.assigned_at = at(assignedAt);
    moveTo(admin, t, 'assigned');
    notify(admin, t, 'ticket_assigned');
  }
  if (isAwaitingAssignee(t) || t.status === 'assigned') {
    if (spec.status === 'assigned' || spec.status === 'new') return;
  }
  if (spec.status === 'cancelled') {
    t.cancel_reason = 'Доску повесили своими силами';
    return moveTo({ ...admin, now: assignedAt }, t, 'cancelled');
  }
  const executor = { db, now: Math.min(assignedAt + HOUR, now - 1), actor: spec.to ?? ADMIN_ID };
  moveTo(executor, t, 'in_progress');
  if (spec.status !== 'in_progress') finish(db, t, spec, created, now);
}

function finish(db: Db, t: DbTicket, spec: TicketSpec, created: number, now: number): void {
  const doneAt = Math.min(created + (spec.took ?? 1) * HOUR, now - HOUR / 2);
  const executor = { db, now: doneAt, actor: spec.to ?? ADMIN_ID };
  t.completed_at = at(doneAt);
  t.resolution = 'Работы выполнены, всё проверено.';
  moveTo(executor, t, 'done');
  notify(executor, t, 'ticket_completed');
  const later = { db, now: Math.min(doneAt + HOUR, now - 1), actor: spec.by };
  if (spec.status === 'reopened') {
    t.completed_at = null;
    t.reopen_count = 1;
    Object.assign(t, deadlines(t.priority, later.now));
    moveTo(later, t, 'reopened', 'Одна лампа снова погасла');
    notify(later, t, 'ticket_reopened');
  }
  if (spec.status === 'closed') {
    t.closed_at = at(later.now);
    t.rating = spec.rating ?? 5;
    moveTo(later, t, 'closed', 'Спасибо!');
  }
}

function decorate(db: Db, t: DbTicket, spec: TicketSpec, created: number): void {
  const author = { db, now: created + HOUR / 4, actor: spec.by };
  if (spec.comment) {
    t.comments.push({
      id: nextId(db),
      authorId: spec.by,
      text: spec.comment,
      is_internal: false,
      created_at: at(author.now),
    });
    logEvent(author, t, 'comment_added');
  }
  if (spec.photo) {
    const kind = isFinished(t) ? 'after' : 'before';
    const uploader = kind === 'after' ? (spec.to ?? spec.by) : spec.by;
    const file = { kind, name: 'photo.svg', size: 24_000, type: 'image/svg+xml' } as const;
    t.files.push({ id: nextId(db), ...file, authorId: uploader, created_at: at(created) });
  }
}

export function seedDb(now: number): Db {
  const users: DbUser[] = seedUsers();
  const db: Db = { users, tickets: [], notifications: [], lastId: 0 };
  /* Старые заявки создаются первыми, чтобы номера росли вместе с датой */
  for (const spec of [...TICKETS].sort((a, b) => b.ago - a.ago)) {
    const created = now - spec.ago * HOUR;
    const t = draft(db, spec, created);
    db.tickets.push(t);
    const applicant = { db, now: created, actor: spec.by };
    logEvent(applicant, t, 'created');
    notify(applicant, t, 'ticket_created');
    advance(db, t, spec, created, now);
    decorate(db, t, spec, created);
  }
  db.notifications.sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const n of db.notifications) n.is_read = Date.parse(n.created_at) < now - 24 * HOUR;
  return db;
}
