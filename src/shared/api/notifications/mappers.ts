import type { NotificationDto, NotificationPrefsDto } from '../dto';
import type { UserId } from '@/shared/config/ids';
import type { AppNotification, NotificationPrefs } from './notification';

export const mapNotification = (n: NotificationDto, userId: UserId): AppNotification => ({
  id: n.id,
  user: userId,
  type: n.type,
  ticket: n.ticket,
  number: n.ticket_number,
  title: n.title,
  body: n.body,
  actor: n.actor_name,
  at: n.created_at,
  read: n.is_read,
});

export const mapPrefs = (p: NotificationPrefsDto): NotificationPrefs => ({
  email: p.email,
  off: p.email_disabled_types || [],
  quiet: p.quiet_mode,
  qs: (p.quiet_start || '22:00').slice(0, 5),
  qe: (p.quiet_end || '08:00').slice(0, 5),
});

export const prefsToBody = (p: NotificationPrefs): NotificationPrefsDto => ({
  email: p.email,
  email_disabled_types: p.off,
  quiet_mode: p.quiet,
  quiet_start: p.quiet ? p.qs : null,
  quiet_end: p.quiet ? p.qe : null,
});
