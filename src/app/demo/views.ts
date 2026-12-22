import type { TicketDetailDto, TicketListDto, UserDto, UserRefDto } from '@/shared/api/dto';
import { isActive, isAwaitingAssignee } from '@/shared/config/statuses';
import { ROLES } from '@/shared/config/roles';
import { canSee } from '@/entities/ticket/model/permissions';
import { isAdmin, isApplicant, primaryRole } from '@/entities/user/model/roles';
import type { DbTicket, DbUser } from './db';
import { refuse, type Ctx } from './http';
import { CATEGORIES, LOCATIONS } from './seed/refs';

export const userDto = (u: DbUser): UserDto => ({
  id: u.id,
  email: u.email,
  full_name: u.full_name,
  phone: u.phone,
  role_codes: u.roles,
  status: u.status,
});

export const findUser = (ctx: Ctx, id: number): DbUser =>
  ctx.db.users.find(u => u.id === id) ?? refuse(404, 'Пользователь не найден');

export function findTicket(ctx: Ctx): DbTicket {
  const id = Number(ctx.params.id);
  const t = ctx.db.tickets.find(x => x.id === id) ?? refuse(404, 'Заявка не найдена');
  if (!canSee(t, ctx.me)) refuse(403, 'Эта заявка вам недоступна');
  return t;
}

/* Заявитель видит сотрудников службы только по роли: без id, имени и контактов */
export function userRef(ctx: Ctx, id: number | null): UserRefDto | null {
  const u = ctx.db.users.find(x => x.id === id);
  if (!u) return null;
  if (!isApplicant(ctx.me) || u.id === ctx.me.id) return userDto(u);
  const role = isAdmin(u) ? primaryRole(u) : 'executor';
  return { full_name: ROLES[role], role_codes: [role] };
}

export const categoryName = (id: number | null): string =>
  CATEGORIES.find(c => c.id === id)?.name ?? 'Другое';

export const locationName = (id: number): string => LOCATIONS.find(l => l.id === id)?.name ?? '';

export function listDto(ctx: Ctx, t: DbTicket): TicketListDto {
  const late = (due: string) => Date.parse(due) < ctx.now;
  return {
    id: t.id,
    number: t.number,
    title: t.title,
    status: t.status,
    priority: t.priority,
    category: t.category,
    category_name: categoryName(t.category),
    location: t.location,
    location_name: locationName(t.location),
    location_detail: t.location_detail,
    applicant: userRef(ctx, t.applicant),
    assignee: userRef(ctx, t.assignee),
    created_at: t.created_at,
    reaction_due_at: t.reaction_due_at,
    due_at: t.due_at,
    reacted_at: t.reacted_at,
    is_overdue: isActive(t) && late(t.due_at),
    is_reaction_overdue: isAwaitingAssignee(t) && late(t.reaction_due_at),
  };
}

export function detailDto(ctx: Ctx, t: DbTicket): TicketDetailDto {
  const staff = !isApplicant(ctx.me);
  return {
    ...listDto(ctx, t),
    description: t.description,
    resolution: t.resolution,
    rating: t.rating,
    reopen_count: t.reopen_count,
    cancel_reason: t.cancel_reason,
    assigned_at: t.assigned_at,
    completed_at: t.completed_at,
    closed_at: t.closed_at,
    updated_at: t.updated_at,
    comments: t.comments
      .filter(c => staff || !c.is_internal)
      .map(({ authorId, ...c }) => ({ ...c, author: userRef(ctx, authorId) })),
    attachments: t.files.map(f => ({
      id: f.id,
      kind: f.kind,
      original_name: f.name,
      size: f.size,
      content_type: f.type,
      uploaded_by: userRef(ctx, f.authorId),
      created_at: f.created_at,
      download_url: `/api/v1/attachments/${f.id}/download/`,
    })),
    links: t.links.map(link => {
      const target = ctx.db.tickets.find(x => x.id === link.target);
      return { ...link, target_number: target?.number ?? '', target_title: target?.title ?? '' };
    }),
    history: t.transitions,
  };
}
