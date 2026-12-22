import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchHistory, fetchTicket, fetchTickets } from '@/shared/api/endpoints/tickets';
import type { Ticket } from '../model/ticket';
import type { TicketId } from '@/shared/config/ids';
import { useIsSignedIn } from '@/shared/auth/use-session';
import { knownTickets } from './cache';
import { addUserRefs } from '@/entities/user/api/add-user-refs';
import { queryKeys } from '@/shared/api/query-keys';
import {
  collectUserRefs,
  historyEvents,
  mapTicketDetail,
  mapTicketList,
  refUserId,
} from './ticket-data';
import { POLL, STALE } from '@/shared/api/timing';

/* Все заявки, доступные роли: ограничивает видимость сам сервер */
export function useTickets() {
  const qc = useQueryClient();
  const signedIn = useIsSignedIn();
  return useQuery({
    queryKey: queryKeys.tickets.list,
    queryFn: async (): Promise<Ticket[]> => {
      const dtos = await fetchTickets();
      addUserRefs(
        qc,
        dtos.flatMap(d => collectUserRefs(d)),
      );
      return mapTicketList(dtos, knownTickets(qc), refUserId);
    },
    enabled: signedIn,
    staleTime: STALE.tickets,
    refetchInterval: POLL.tickets,
  });
}

/* Пока карточка грузится, показываем то, что уже есть в списке (isPlaceholderData) */
export function useTicket(id: TicketId | null) {
  const qc = useQueryClient();
  const signedIn = useIsSignedIn();
  return useQuery({
    queryKey: queryKeys.tickets.detail(id ?? 0),
    queryFn:
      id === null
        ? skipToken
        : async (): Promise<Ticket> => {
            const [dto, events] = await Promise.all([fetchTicket(id), fetchHistory(id)]);
            const history = historyEvents(events);
            addUserRefs(qc, collectUserRefs(dto, history));
            const prev = qc.getQueryData<Ticket>(queryKeys.tickets.detail(id));
            return mapTicketDetail(dto, history, prev, refUserId);
          },
    enabled: signedIn && id !== null,
    staleTime: STALE.tickets,
    refetchInterval: POLL.tickets,
    placeholderData: () =>
      qc.getQueryData<Ticket[]>(queryKeys.tickets.list)?.find(t => t.id === id),
  });
}
