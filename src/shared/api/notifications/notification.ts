import type { TicketId, UserId } from '@/shared/config/ids';
import type { NotificationType } from '@/shared/config/notifications';

export interface NotificationPrefs {
  email: boolean;
  off: NotificationType[];
  quiet: boolean;
  qs: string;
  qe: string;
}

export interface AppNotification {
  id: number;
  user: UserId;
  type: NotificationType;
  ticket: TicketId | null;
  number: string;
  title: string;
  body: string;
  actor: string;
  at: string;
  read: boolean;
}
