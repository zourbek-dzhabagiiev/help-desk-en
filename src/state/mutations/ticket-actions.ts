import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { EditTicketBody } from '@/shared/api/bodies';
import type { TicketDetailDto } from '@/shared/api/dto';
import {
  addComment,
  assignTicket,
  cancelTicket,
  completeTicket,
  confirmTicket,
  editTicket,
  reopenTicket,
  rejectTicket,
  startTicket,
} from '@/shared/api/endpoints/tickets';
import type { Ticket } from '@/domain/types';
import type { TicketId } from '@/shared/config/ids';
import { applyTicketDto } from '../queries/cache';
import { queryKeys } from '@/shared/api/query-keys';
import { uploadAll, type UploadItem } from './upload';

export interface WithUploadResult {
  ticket: Ticket;
  /* Подписи файлов, которые не загрузились */
  failed: string[];
}

export const refreshTickets = (qc: QueryClient) =>
  qc.invalidateQueries({ queryKey: queryKeys.tickets.all });

/* Действие, в ответ на которое сервер присылает обновлённую заявку: кладём её в кэш сразу,
   а затем перезапрашиваем списки и карточки (журнал событий приходит отдельно). */
function useTicketAction<V>(run: (vars: V) => Promise<TicketDetailDto>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: V): Promise<Ticket> => applyTicketDto(qc, await run(vars)),
    onSettled: () => refreshTickets(qc),
  });
}

export const useAssignTicket = () =>
  useTicketAction((v: { id: TicketId; assigneeId: number | string }) =>
    assignTicket(v.id, { assignee_id: v.assigneeId }),
  );

export const useStartTicket = () => useTicketAction((v: { id: TicketId }) => startTicket(v.id));

export const useRejectTicket = () =>
  useTicketAction((v: { id: TicketId; reason: string }) =>
    rejectTicket(v.id, { reason: v.reason }),
  );

export const useConfirmTicket = () =>
  useTicketAction((v: { id: TicketId; rating: number; comment: string }) =>
    confirmTicket(v.id, { rating: v.rating, comment: v.comment }),
  );

export const useReopenTicket = () =>
  useTicketAction((v: { id: TicketId; reason: string }) =>
    reopenTicket(v.id, { reason: v.reason }),
  );

export const useCancelTicket = () =>
  useTicketAction((v: { id: TicketId; reason: string }) =>
    cancelTicket(v.id, { reason: v.reason }),
  );

export const useEditTicket = () =>
  useTicketAction((v: { id: TicketId; patch: EditTicketBody }) => editTicket(v.id, v.patch));

/* Фото «после» грузим до завершения: у завершённой заявки вложения уже не принимаются */
export function useCompleteTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: {
      id: TicketId;
      resolution: string;
      files?: readonly UploadItem[];
    }): Promise<WithUploadResult> => {
      const failed = await uploadAll(v.id, 'after', v.files ?? []);
      const dto = await completeTicket(v.id, { resolution: v.resolution });
      return { ticket: applyTicketDto(qc, dto), failed };
    },
    onSettled: () => refreshTickets(qc),
  });
}

export function useAddComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: TicketId; text: string; internal?: boolean }) =>
      addComment(v.id, { text: v.text, is_internal: Boolean(v.internal) }),
    onSettled: () => refreshTickets(qc),
  });
}
