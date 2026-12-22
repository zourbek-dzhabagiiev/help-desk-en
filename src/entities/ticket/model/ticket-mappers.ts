import type {
  AttachmentDto,
  CommentDto,
  HistoryEventDto,
  TicketDetailDto,
  TicketLinkDto,
  TicketListDto,
  UserRefDto,
} from '@/shared/api/dto';
import { STATUS, type Status } from '@/shared/config/statuses';
import type { Attachment, Comment, HistoryEvent, Ticket, TicketLink } from './ticket';
import type { UserId } from '@/shared/config/ids';

const STATUS_BY_LABEL = Object.fromEntries(
  Object.entries(STATUS).map(([key, label]) => [label, key as Status]),
) as Record<string, Status | undefined>;

/* ---------- заявки ---------- */
export type RefUser = (u: UserRefDto | null | undefined) => UserId | null;

export function mapEvent(e: HistoryEventDto, refUser: RefUser): HistoryEvent {
  const status = (v: string | null): string | null =>
    e.action === 'status_changed' ? (STATUS_BY_LABEL[v ?? ''] ?? v) : v;
  return {
    id: e.id,
    at: e.created_at,
    actor: refUser(e.actor),
    action: e.action,
    field: e.field_display || e.field || null,
    fieldCode: e.field ?? null,
    old: status(e.old_value),
    new: status(e.new_value),
    comment: e.comment,
    internal: e.is_internal,
    raw: true,
  };
}

const mapComment = (c: CommentDto, refUser: RefUser): Comment => ({
  id: c.id,
  author: refUser(c.author),
  text: c.text,
  internal: c.is_internal,
  at: c.created_at,
});

const mapAttachment = (
  a: AttachmentDto,
  refUser: RefUser,
  thumbUrl: (id: number) => string | undefined,
): Attachment => ({
  id: a.id,
  kind: a.kind,
  name: a.original_name,
  size: a.size,
  type: a.content_type,
  by: refUser(a.uploaded_by),
  at: a.created_at,
  dl: a.download_url,
  url: thumbUrl(a.id) || '',
});

const mapLink = (k: TicketLinkDto): TicketLink => ({
  id: k.id,
  target: k.target,
  kind: k.kind,
  number: k.target_number,
  title: k.target_title,
});

export const emptyTicket = (): Pick<
  Ticket,
  | 'comments'
  | 'history'
  | 'attachments'
  | 'links'
  | 'detail'
  | 'description'
  | 'resolution'
  | 'rating'
  | 'rating_comment'
  | 'reopen_count'
  | 'cancel_reason'
  | 'completed_at'
  | 'closed_at'
  | 'started_at'
> => ({
  comments: [],
  history: [],
  attachments: [],
  links: [],
  detail: false,
  description: '',
  resolution: '',
  rating: null,
  rating_comment: '',
  reopen_count: 0,
  cancel_reason: '',
  completed_at: null,
  closed_at: null,
  started_at: null,
});

export interface TicketMapContext {
  refUser: RefUser;
  /* заявка из кэша: списочный ответ не должен затирать загруженные подробности */
  prev?: Ticket;
  thumbUrl?: (attachmentId: number) => string | undefined;
}

const isDetail = (d: TicketListDto): d is TicketDetailDto => 'description' in d;

const lastTransitionTo = (d: TicketDetailDto, status: Status) =>
  [...(d.history || [])].reverse().find(h => h.to_status === status);

function mapDetailFields(d: TicketDetailDto, ctx: TicketMapContext): Partial<Ticket> {
  const { refUser, thumbUrl = () => undefined } = ctx;
  const fields: Partial<Ticket> = {
    detail: true,
    description: d.description,
    resolution: d.resolution || '',
    rating: d.rating,
    reopen_count: d.reopen_count,
    cancel_reason: d.cancel_reason || '',
    assigned_at: d.assigned_at || d.reacted_at,
    completed_at: d.completed_at,
    closed_at: d.closed_at,
    updated_at: d.updated_at,
    comments: d.comments.map(c => mapComment(c, refUser)),
    attachments: d.attachments.map(a => mapAttachment(a, refUser, thumbUrl)),
    links: d.links.map(mapLink),
    started_at: lastTransitionTo(d, 'in_progress')?.created_at || null,
  };
  const closing = lastTransitionTo(d, 'closed');
  if (closing?.comment) fields.rating_comment = closing.comment;
  return fields;
}

export function mapTicket(d: TicketListDto, ctx: TicketMapContext): Ticket {
  const base: Ticket = (ctx.prev ?? {
    ...emptyTicket(),
    id: d.id,
  }) as Ticket;
  const ticket: Ticket = {
    ...base,
    id: d.id,
    number: d.number,
    title: d.title,
    status: d.status,
    priority: d.priority,
    category: d.category ?? -1,
    category_name: d.category_name,
    location: d.location,
    location_name: d.location_name,
    location_detail: d.location_detail || '',
    applicant: ctx.refUser(d.applicant),
    assignee: ctx.refUser(d.assignee),
    created_at: d.created_at,
    reaction_due_at: d.reaction_due_at,
    due_at: d.due_at,
    reacted_at: d.reacted_at,
    is_overdue: d.is_overdue,
    is_reaction_overdue: d.is_reaction_overdue,
  };
  if (!base.detail) ticket.assigned_at = d.reacted_at;
  return isDetail(d) ? { ...ticket, ...mapDetailFields(d, ctx) } : ticket;
}
