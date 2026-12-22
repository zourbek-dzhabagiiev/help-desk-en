import { isApiError } from '@/shared/api/errors';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addLink, createTicket, fetchTicketByNumber } from '@/shared/api/endpoints/tickets';
import type { AttachmentKind, LinkKind } from '@/shared/config/tickets';
import type { TicketId } from '@/shared/config/ids';
import { applyTicketDto } from '../queries/cache';
import { createTicketBody, type NewTicket } from './bodies';
import { refreshTickets, type WithUploadResult } from './ticket-actions';
import { uploadAll, type UploadItem } from './upload';

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: {
      data: NewTicket;
      files?: readonly UploadItem[];
    }): Promise<WithUploadResult> => {
      const dto = await createTicket(createTicketBody(v.data));
      /* Заявка уже создана: сбой файлов не отменяет её, а возвращается списком */
      const failed = await uploadAll(dto.id, 'before', v.files ?? []);
      return { ticket: applyTicketDto(qc, dto), failed };
    },
    onSettled: () => refreshTickets(qc),
  });
}

export function useLinkTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: TicketId; targetId: TicketId; kind: LinkKind }) =>
      addLink(v.id, { target_id: v.targetId, kind: v.kind }),
    onSettled: () => refreshTickets(qc),
  });
}

export function useUploadAttachments() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: TicketId; kind: AttachmentKind; files: readonly UploadItem[] }) =>
      uploadAll(v.id, v.kind, v.files),
    onSettled: () => refreshTickets(qc),
  });
}

/* Связь по номеру: сначала ищем заявку, потом связываем. Возвращает номер найденной заявки */
export function useLinkTicketByNumber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: TicketId; number: string; kind: LinkKind }): Promise<string> => {
      const target = await fetchTicketByNumber(v.number).catch((e: unknown) => {
        throw isApiError(e) && e.status === 404 ? new Error('Заявки с таким номером нет') : e;
      });
      if (target.id === v.id) throw new Error('Это та же заявка');
      await addLink(v.id, { target_id: target.id, kind: v.kind });
      return target.number;
    },
    onSettled: () => refreshTickets(qc),
  });
}
