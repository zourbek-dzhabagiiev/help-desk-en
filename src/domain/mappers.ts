import type {
  CategoryDto,
  LocationDto,
  NotificationDto,
  NotificationPrefsDto,
  UserDto,
  UserRefDto,
} from '@/api/dto';
import type {
  AppNotification,
  Category,
  Location,
  Me,
  NotificationPrefs,
  User,
  UserId,
} from './types';

const CATEGORY_ICONS: Record<string, string> = {
  plumbing: 'droplet',
  electricity: 'zap',
  furniture: 'armchair',
  cleaning: 'spray-can',
  it: 'wifi',
  hvac: 'wind',
  doors: 'door-open',
};

/* ---------- пользователи ---------- */

/* Заявителю служба приходит без id — её id строится по роли */
export const userRefId = (u: UserRefDto): UserId => u.id ?? `role:${u.full_name || 'Служба'}`;

/* Вливает данные вложенного пользователя в уже известного (или создаёт нового) */
export function mergeUserRef(prev: User | undefined, u: UserRefDto): User {
  const base: User = prev ?? {
    id: userRefId(u),
    name: '',
    email: '',
    phone: '',
    roles: [],
    status: 'active',
    hidden: u.id === null || u.id === undefined,
  };
  return {
    ...base,
    name: u.full_name || u.email || base.name || '—',
    email: u.email || base.email,
    phone: u.phone !== undefined ? u.phone || '' : base.phone,
    roles: u.role_codes ?? base.roles,
    status: u.status ?? base.status,
  };
}

export const mapMe = (u: UserDto): Me => ({
  id: u.id,
  name: u.full_name || u.email,
  email: u.email,
  phone: u.phone || '',
  roles: u.role_codes || [],
  status: u.status,
});

/* ---------- справочники ---------- */
export const mapCategory = (c: CategoryDto): Category => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  parent: c.parent ?? null,
  active: c.is_active !== false,
  icon: c.parent ? undefined : CATEGORY_ICONS[c.slug] || 'wrench',
});

export const mapLocation = (l: LocationDto): Location => ({
  id: l.id,
  building: l.building,
  floor: l.floor,
  zone: l.zone,
  name: l.name,
  active: l.is_active !== false,
});

/* ---------- уведомления ---------- */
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
