import { ADMIN_ROLES, MANAGED_ROLES, type PickableRole, type Role } from '@/shared/config/roles';

/* Какая из трёх рабочих ролей сейчас у пользователя: администратор сильнее исполнителя */
export function workingRole(roles: readonly Role[]): PickableRole {
  if (roles.some(r => ADMIN_ROLES.some(a => a === r))) return 'admin';
  if (roles.includes('executor')) return 'executor';
  return 'employee';
}

export interface RolePlan {
  add: Role[];
  remove: Role[];
}

/* Как перейти к одной рабочей роли. «Заявитель» (employee) остаётся у всех: по нему
   сервер разрешает подавать заявки, поэтому его не снимаем, а при необходимости добавляем. */
export function rolePlan(current: readonly Role[], target: Role): RolePlan {
  const add: Role[] = [];
  if (!current.includes(target)) add.push(target);
  if (target !== 'employee' && !current.includes('employee')) add.push('employee');
  const managed: readonly Role[] = MANAGED_ROLES;
  const remove = current.filter(r => r !== target && r !== 'employee' && managed.includes(r));
  return { add, remove };
}

/* Роли для подписей: «Заявитель» скрыт, если есть рабочая роль */
export const visibleRoles = (roles: readonly Role[]): Role[] =>
  roles.filter(r => r !== 'employee' || roles.length === 1);
