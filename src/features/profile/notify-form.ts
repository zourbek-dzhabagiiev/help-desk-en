import { NOTIFICATION_TYPE, type NotificationType } from '@/shared/config/notifications';
import type { NotificationPrefs } from '@/shared/api/notifications/notification';

interface NotifyGroup {
  title: string;
  types: readonly NotificationType[];
}

export const NOTIFY_GROUPS: readonly NotifyGroup[] = [
  {
    title: 'Ход заявки',
    types: [
      'ticket_created',
      'ticket_assigned',
      'ticket_started',
      'ticket_rejected',
      'ticket_completed',
      'ticket_reopened',
      'ticket_closed',
      'ticket_cancelled',
      'ticket_changed',
    ],
  },
  { title: 'Сроки', types: ['sla_breached', 'sla_due_soon'] },
  { title: 'Комментарии и файлы', types: ['ticket_commented', 'file_added'] },
];

export const typeLabel = (type: NotificationType): string => NOTIFICATION_TYPE[type];

/* В настройках хранится список отключённых типов, а в форме — галочки у включённых */
export function setTypeEnabled(
  prefs: NotificationPrefs,
  type: NotificationType,
  enabled: boolean,
): NotificationPrefs {
  const off = prefs.off.filter(t => t !== type);
  return { ...prefs, off: enabled ? off : [...off, type] };
}

export interface QuietError {
  field: 'qs' | 'qe';
  text: string;
}

export function quietError(prefs: NotificationPrefs): QuietError | null {
  if (!prefs.quiet || (prefs.qs && prefs.qe)) return null;
  return {
    field: prefs.qs ? 'qe' : 'qs',
    text: 'Укажите время начала и конца тихого режима',
  };
}

export const nameError = (name: string): string => (name.trim() ? '' : 'Имя не может быть пустым');
