import type { ReportPeriodQuery } from './reports-model';
import type { TicketId } from '@/shared/config';

/* TanStack Query cache keys. A shared prefix lets you reset a whole group:
   invalidateQueries({ queryKey: queryKeys.tickets.all }) refreshes both the list and every ticket. */
export const queryKeys = {
  me: ['me'] as const,
  consent: ['consent'] as const,
  directory: ['directory'] as const,
  refs: ['refs'] as const,
  users: ['users'] as const,
  tickets: {
    all: ['tickets'] as const,
    list: ['tickets', 'list'] as const,
    detail: (id: TicketId) => ['tickets', 'detail', id] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: ['notifications', 'list'] as const,
    unread: ['notifications', 'unread'] as const,
    prefs: ['notifications', 'prefs'] as const,
  },
  /* Attachment content never changes: the key is its download path */
  attachment: (downloadUrl: string) => ['attachments', downloadUrl] as const,
  reports: (query: ReportPeriodQuery) => ['reports', query] as const,
};
