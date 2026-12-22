import type { ReportPeriodQuery } from './reports-model';
import type { TicketId } from '@/shared/config/ids';

/* Ключи кэша TanStack Query. Общий префикс позволяет сбросить группу целиком:
   invalidateQueries({ queryKey: queryKeys.tickets.all }) обновит и список, и все карточки. */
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
  /* Содержимое вложения не меняется: ключ — путь скачивания */
  attachment: (downloadUrl: string) => ['attachments', downloadUrl] as const,
  reports: (query: ReportPeriodQuery) => ['reports', query] as const,
};
