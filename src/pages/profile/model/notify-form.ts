import { NOTIFICATION_TYPE, type NotificationType } from '@/shared/config';
import type { NotificationPrefs } from '@/shared/api';

interface NotifyGroup {
  title: string;
  types: readonly NotificationType[];
}

export const NOTIFY_GROUPS: readonly NotifyGroup[] = [
  {
    title: 'Ticket progress',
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
  { title: 'Deadlines', types: ['sla_breached', 'sla_due_soon'] },
  { title: 'Comments and files', types: ['ticket_commented', 'file_added'] },
];

export const typeLabel = (type: NotificationType): string => NOTIFICATION_TYPE[type];

/* Settings store the list of disabled types, while the form has checkboxes for enabled ones */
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
    text: 'Set the start and end time of quiet hours',
  };
}

export const nameError = (name: string): string => (name.trim() ? '' : 'Name can’t be empty');
