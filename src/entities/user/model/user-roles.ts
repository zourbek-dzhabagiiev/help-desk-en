import { ADMIN_ROLES, MANAGED_ROLES, type PickableRole, type Role } from '@/shared/config';

/* Which of the three working roles the user has now: administrator outranks technician */
export function workingRole(roles: readonly Role[]): PickableRole {
  if (roles.some(r => ADMIN_ROLES.some(a => a === r))) return 'admin';
  if (roles.includes('executor')) return 'executor';
  return 'employee';
}

export interface RolePlan {
  add: Role[];
  remove: Role[];
}

/* How to move to a single working role. Everyone keeps “Requester” (employee):
   the server allows submitting tickets by it, so we never remove it and add it if needed. */
export function rolePlan(current: readonly Role[], target: Role): RolePlan {
  const add: Role[] = [];
  if (!current.includes(target)) add.push(target);
  if (target !== 'employee' && !current.includes('employee')) add.push('employee');
  const managed: readonly Role[] = MANAGED_ROLES;
  const remove = current.filter(r => r !== target && r !== 'employee' && managed.includes(r));
  return { add, remove };
}

/* Roles for labels: “Requester” is hidden when there is a working role */
export const visibleRoles = (roles: readonly Role[]): Role[] =>
  roles.filter(r => r !== 'employee' || roles.length === 1);
