import type { HistoryEventDto, TicketDetailDto, TicketListDto, UserRefDto } from '@/shared/api/dto';
import { userRefId } from '@/entities/user/model/user-ref';
import { mapEvent, mapTicket, type RefUser } from '../model/ticket-mappers';
import type { Ticket } from '../model/ticket';
import type { TicketId } from '@/shared/config/ids';

export type TicketsById = ReadonlyMap<TicketId, Ticket>;

/* Список приходит без подробностей. Для заявок, чья карточка уже загружена, берём её
   как основу — иначе открытая карточка «обеднеет» после фонового обновления списка. */
export function mapTicketList(
  list: readonly TicketListDto[],
  known: TicketsById,
  refUser: RefUser,
): Ticket[] {
  return list.map(d => mapTicket(d, { refUser, prev: known.get(d.id) }));
}

/* Карточка: подробные поля и журнал событий из отдельного запроса */
export function mapTicketDetail(
  d: TicketDetailDto,
  events: readonly HistoryEventDto[],
  prev: Ticket | undefined,
  refUser: RefUser,
): Ticket {
  const ticket = mapTicket(d, { refUser, prev });
  return { ...ticket, history: events.map(e => mapEvent(e, refUser)) };
}

/* Журнал отдаётся то массивом, то страницей списка */
export function historyEvents(
  raw: HistoryEventDto[] | { results: HistoryEventDto[] } | null,
): HistoryEventDto[] {
  if (Array.isArray(raw)) return raw;
  return raw?.results ?? [];
}

/* Заявителю служба приходит без id, поэтому id пользователя строит userRefId (по роли) */
export const refUserId: RefUser = u => (u ? userRefId(u) : null);

/* Все вложенные пользователи заявки — для справочника имён */
export function collectUserRefs(
  d: TicketListDto | TicketDetailDto,
  events: readonly HistoryEventDto[] = [],
): UserRefDto[] {
  const refs: (UserRefDto | null)[] = [d.applicant, d.assignee, ...events.map(e => e.actor)];
  if ('comments' in d) {
    refs.push(...d.comments.map(c => c.author), ...d.attachments.map(a => a.uploaded_by));
  }
  return refs.filter((u): u is UserRefDto => u !== null);
}
