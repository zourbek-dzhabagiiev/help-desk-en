import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addLink, createTicket } from '@/api/endpoints/tickets';
import type { AttachmentKind, LinkKind } from '@/domain/constants/tickets';
import type { TicketId } from '@/domain/types';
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
