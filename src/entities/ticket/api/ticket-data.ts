import type { HistoryEventDto, TicketDetailDto, TicketListDto, UserRefDto } from '@/shared/api';
import { userRefId } from '@/entities/user/@x/ticket';
import { mapEvent, mapTicket, type RefUser } from '../model/ticket-mappers';
import type { Ticket } from '../model/ticket';
import type { TicketId } from '@/shared/config';

export type TicketsById = ReadonlyMap<TicketId, Ticket>;

/* The list comes without details. For tickets whose card is already loaded, use it
   as the base; otherwise an open card would lose data after a background list refresh. */
export function mapTicketList(
  list: readonly TicketListDto[],
  known: TicketsById,
  refUser: RefUser,
): Ticket[] {
  return list.map(d => mapTicket(d, { refUser, prev: known.get(d.id) }));
}

/* Card: detail fields plus the event history from a separate request */
export function mapTicketDetail(
  d: TicketDetailDto,
  events: readonly HistoryEventDto[],
  prev: Ticket | undefined,
  refUser: RefUser,
): Ticket {
  const ticket = mapTicket(d, { refUser, prev });
  return { ...ticket, history: events.map(e => mapEvent(e, refUser)) };
}

/* History comes either as an array or as a list page */
export function historyEvents(
  raw: HistoryEventDto[] | { results: HistoryEventDto[] } | null,
): HistoryEventDto[] {
  if (Array.isArray(raw)) return raw;
  return raw?.results ?? [];
}

/* Requesters get staff without an id, so userRefId builds the user id (from the role) */
export const refUserId: RefUser = u => (u ? userRefId(u) : null);

/* All users nested in a ticket, for the name directory */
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
