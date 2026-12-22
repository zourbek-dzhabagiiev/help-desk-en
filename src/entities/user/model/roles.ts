import { ADMIN_ROLES, type Role } from '@/shared/config/roles';
import type { User } from '@/shared/auth/user';

export type Viewer = Pick<User, 'id' | 'roles'>;
export type ViewerOrNull = Viewer | null | undefined;
export type ActorRole = 'admin' | 'executor' | 'applicant';

export const hasRole = (me: ViewerOrNull, ...roles: Role[]): boolean =>
  !!me && roles.some(r => me.roles.includes(r));

export function primaryRole(u: ViewerOrNull): Role {
  for (const r of [...ADMIN_ROLES, 'executor', 'employee', 'guest'] as const)
    if (u?.roles.includes(r)) return r;
  return 'guest';
}

/* Три роли: заявитель (employee), исполнитель (executor), администратор (admin).
   Заявитель только подаёт заявки и видит свои; исполнитель видит назначенные ему;
   администратор видит всё, но заявки не создаёт. */
export const isAdmin = (me: ViewerOrNull): boolean => hasRole(me, ...ADMIN_ROLES);
export const isExecutor = (me: ViewerOrNull): boolean => !isAdmin(me) && hasRole(me, 'executor');
export const isApplicant = (me: ViewerOrNull): boolean => !isAdmin(me) && !isExecutor(me);

export const actorRole = (me: ViewerOrNull): ActorRole =>
  isAdmin(me) ? 'admin' : isExecutor(me) ? 'executor' : 'applicant';

export const can = {
  create: isApplicant,
  assign: isAdmin,
  reports: isAdmin,
  users: isAdmin,
  allTickets: isAdmin,
  staff: (me: ViewerOrNull): boolean => isAdmin(me) || isExecutor(me),
  priority: isAdmin,
  notifications: (me: ViewerOrNull): boolean => isAdmin(me) || isExecutor(me),
};
