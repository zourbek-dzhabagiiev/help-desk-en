import type { QueryClient } from '@tanstack/react-query';
import { type TicketDetailDto, queryKeys } from '@/shared/api';
import { mapTicket } from '../model/ticket-mappers';
import type { Ticket } from '../model/ticket';
import type { TicketId } from '@/shared/config';
import { addUserRefs } from '@/entities/user/@x/ticket';
import { collectUserRefs, refUserId, type TicketsById } from './ticket-data';

/* Loaded cards: the base a list response is applied on top of */
export function knownTickets(qc: QueryClient): TicketsById {
  const byId = new Map<TicketId, Ticket>();
  const cards = qc.getQueriesData<Ticket>({ queryKey: [...queryKeys.tickets.all, 'detail'] });
  for (const [, ticket] of cards) if (ticket) byId.set(ticket.id, ticket);
  return byId;
}

/* A fresh ticket goes into both the card and the list without waiting for refetches */
export function putTicket(qc: QueryClient, ticket: Ticket): void {
  qc.setQueryData(queryKeys.tickets.detail(ticket.id), ticket);
  qc.setQueryData<Ticket[]>(queryKeys.tickets.list, list =>
    list?.map(t => (t.id === ticket.id ? ticket : t)),
  );
}

/* Ticket action response → model. The previous card’s history is kept until refetch */
export function applyTicketDto(qc: QueryClient, dto: TicketDetailDto): Ticket {
  const prev = qc.getQueryData<Ticket>(queryKeys.tickets.detail(dto.id));
  addUserRefs(qc, collectUserRefs(dto));
  const ticket = mapTicket(dto, { refUser: refUserId, prev });
  putTicket(qc, ticket);
  return ticket;
}
