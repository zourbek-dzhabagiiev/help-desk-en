import type { AttachmentKind } from '@/shared/config/tickets';
import type { TicketId } from '@/shared/config/ids';
import type { HistoryEventDto, TicketDetailDto, TicketListDto } from '../dto';
import type {
  AssignBody,
  CommentBody,
  CompleteBody,
  ConfirmBody,
  CreateTicketBody,
  EditTicketBody,
  LinkBody,
  ReasonBody,
} from '../bodies';
import { fetchAll, fetchBlob, request } from '../client';

const post = (id: TicketId, action: string, body: unknown = {}) =>
  request<TicketDetailDto>(`/tickets/${id}/${action}/`, { method: 'POST', body });

export const fetchTickets = () => fetchAll<TicketListDto>('/tickets/', { ordering: '-created_at' });

export const fetchTicket = (id: TicketId) => request<TicketDetailDto>(`/tickets/${id}/`);

export const fetchTicketByNumber = (number: string) =>
  request<TicketDetailDto>(`/tickets/by-number/${encodeURIComponent(number)}/`);

export const fetchHistory = (id: TicketId) =>
  request<HistoryEventDto[] | { results: HistoryEventDto[] }>(`/tickets/${id}/history/`);

export const createTicket = (body: CreateTicketBody) =>
  request<TicketDetailDto>('/tickets/', { method: 'POST', body });

export const editTicket = (id: TicketId, body: EditTicketBody) =>
  request<TicketDetailDto>(`/tickets/${id}/`, { method: 'PATCH', body });

export const assignTicket = (id: TicketId, body: AssignBody) => post(id, 'assign', body);
export const startTicket = (id: TicketId) => post(id, 'start');
export const completeTicket = (id: TicketId, body: CompleteBody) => post(id, 'complete', body);
export const rejectTicket = (id: TicketId, body: ReasonBody) => post(id, 'reject', body);
export const confirmTicket = (id: TicketId, body: ConfirmBody) => post(id, 'confirm', body);
export const reopenTicket = (id: TicketId, body: ReasonBody) => post(id, 'reopen', body);
export const cancelTicket = (id: TicketId, body: ReasonBody) => post(id, 'cancel', body);

export const addComment = (id: TicketId, body: CommentBody) =>
  request<unknown>(`/tickets/${id}/comments/`, { method: 'POST', body });

export const addLink = (id: TicketId, body: LinkBody) =>
  request<unknown>(`/tickets/${id}/links/`, { method: 'POST', body });

export function uploadAttachment(id: TicketId, file: Blob, name: string, kind: AttachmentKind) {
  const form = new FormData();
  form.append('file', file, name);
  form.append('kind', kind);
  return request<unknown>(`/tickets/${id}/attachments/`, { method: 'POST', form });
}

/* download_url из вложения: путь вида '/api/v1/…' */
export const downloadAttachment = (downloadUrl: string) => fetchBlob(downloadUrl);
