import type { IconName } from '@/shared/ui';
import { NOTIFICATION_TYPE, type NotificationType } from '@/shared/config';
import type { AppNotification } from '@/shared/api';

interface TypeView {
  icon: IconName;
  /* Empty text means the type name is used */
  text: string;
}

const TYPE_VIEW: Record<NotificationType, TypeView> = {
  ticket_created: { icon: 'sparkles', text: 'New ticket' },
  ticket_assigned: { icon: 'user-plus', text: '' },
  ticket_started: { icon: 'play', text: 'The technician started work' },
  ticket_rejected: { icon: 'arrow-left', text: 'The technician declined the ticket' },
  ticket_completed: { icon: 'circle-check', text: 'Work is done. Accept and rate it' },
  ticket_reopened: { icon: 'rotate-ccw', text: 'Ticket reopened' },
  ticket_closed: { icon: 'shield', text: 'Ticket closed' },
  ticket_cancelled: { icon: 'ban', text: 'Ticket canceled' },
  ticket_commented: { icon: 'message-square', text: 'New comment' },
  sla_breached: { icon: 'triangle-alert', text: 'Deadline missed' },
  sla_due_soon: { icon: 'clock', text: 'Deadline approaching' },
  file_added: { icon: 'paperclip', text: 'File added' },
  ticket_changed: { icon: 'pencil', text: 'Ticket updated' },
};

export const notificationIcon = (type: NotificationType): IconName =>
  (TYPE_VIEW as Partial<Record<string, TypeView>>)[type]?.icon ?? 'bell';

export function notificationText(n: Pick<AppNotification, 'title' | 'type'>): string {
  const known = (TYPE_VIEW as Partial<Record<string, TypeView>>)[n.type];
  return n.title || known?.text || NOTIFICATION_TYPE[n.type] || '';
}
