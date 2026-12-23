import { isApiError, addLink, createTicket, fetchTicketByNumber } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AttachmentKind, LinkKind, TicketId } from '@/shared/config';
import { applyTicketDto } from './cache';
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
      /* The ticket already exists: file failures don’t undo it, they are returned as a list */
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

/* Linking by number: find the ticket first, then link. Returns the found ticket’s number */
export function useLinkTicketByNumber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: TicketId; number: string; kind: LinkKind }): Promise<string> => {
      const target = await fetchTicketByNumber(v.number).catch((e: unknown) => {
        throw isApiError(e) && e.status === 404
          ? new Error('There’s no ticket with that number')
          : e;
      });
      if (target.id === v.id) throw new Error('That’s the same ticket');
      await addLink(v.id, { target_id: target.id, kind: v.kind });
      return target.number;
    },
    onSettled: () => refreshTickets(qc),
  });
}
