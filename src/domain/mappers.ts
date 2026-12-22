import type { CategoryDto, LocationDto, UserRefDto } from '@/shared/api/dto';
import type { Category, Location } from './types';
import type { User } from '@/shared/auth/user';
import type { UserId } from '@/shared/config/ids';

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
