import type { QueryClient } from '@tanstack/react-query';
import type { TicketDetailDto } from '@/shared/api/dto';
import { mapTicket } from '../model/ticket-mappers';
import type { Ticket } from '../model/ticket';
import type { TicketId } from '@/shared/config/ids';
import { addUserRefs } from '@/entities/user/api/add-user-refs';
import { queryKeys } from '@/shared/api/query-keys';
import { collectUserRefs, refUserId, type TicketsById } from './ticket-data';

/* Загруженные карточки: основа, на которую ложится списочный ответ */
export function knownTickets(qc: QueryClient): TicketsById {
  const byId = new Map<TicketId, Ticket>();
  const cards = qc.getQueriesData<Ticket>({ queryKey: [...queryKeys.tickets.all, 'detail'] });
  for (const [, ticket] of cards) if (ticket) byId.set(ticket.id, ticket);
  return byId;
}

/* Свежая заявка попадает и в карточку, и в список, не дожидаясь повторных запросов */
export function putTicket(qc: QueryClient, ticket: Ticket): void {
  qc.setQueryData(queryKeys.tickets.detail(ticket.id), ticket);
  qc.setQueryData<Ticket[]>(queryKeys.tickets.list, list =>
    list?.map(t => (t.id === ticket.id ? ticket : t)),
  );
}

/* Ответ действия с заявкой → модель. Журнал прежней карточки сохраняется до перезапроса */
export function applyTicketDto(qc: QueryClient, dto: TicketDetailDto): Ticket {
  const prev = qc.getQueryData<Ticket>(queryKeys.tickets.detail(dto.id));
  addUserRefs(qc, collectUserRefs(dto));
  const ticket = mapTicket(dto, { refUser: refUserId, prev });
  putTicket(qc, ticket);
  return ticket;
}
