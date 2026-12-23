import type { UserRefDto } from '@/shared/api';
import type { UserId } from '@/shared/config';
import type { User } from '@/shared/auth';

/* Requesters get staff without an id, so the id is built from the role */
export const userRefId = (u: UserRefDto): UserId =>
  u.id ?? `role:${u.full_name || 'Campus services'}`;

/* Merges nested user data into a known user (or creates a new one) */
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
