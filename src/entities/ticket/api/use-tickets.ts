import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchHistory, fetchTicket, fetchTickets, queryKeys, POLL, STALE } from '@/shared/api';
import type { Ticket } from '../model/ticket';
import type { TicketId } from '@/shared/config';
import { useIsSignedIn } from '@/shared/auth';
import { knownTickets } from './cache';
import { addUserRefs } from '@/entities/user/@x/ticket';
import {
  collectUserRefs,
  historyEvents,
  mapTicketDetail,
  mapTicketList,
  refUserId,
} from './ticket-data';

/* All tickets available to the role: the server itself limits visibility */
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

/* While the card loads, show what the list already has (isPlaceholderData) */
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
