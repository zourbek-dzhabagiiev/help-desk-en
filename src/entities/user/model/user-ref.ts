import type { UserRefDto } from '@/shared/api/dto';
import type { UserId } from '@/shared/config/ids';
import type { User } from '@/shared/auth/user';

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
