import { ADMIN_ROLES, STAFF_ROLES, type Role } from '@/domain/constants/roles';
import { hasRole, type ViewerOrNull } from '@/domain/permissions';

export interface AccessRule {
  /* Достаточно любой из ролей */
  roles?: readonly Role[];
  /* Любая из этих ролей закрывает раздел, даже если подходит роль из `roles` */
  deny?: readonly Role[];
}

export interface RouteSpec extends AccessRule {
  path: string;
  public?: boolean;
  /* Раздел меню, который подсвечивается на этом экране */
  nav?: string;
}

/* Адреса и права те же, что были в прежней версии приложения */
export const ROUTE_SPECS = [
  { path: '/login', public: true },
  { path: '/register', public: true },
  { path: '/' },
  { path: '/tickets' },
  { path: '/t/:id', nav: '/tickets' },
  { path: '/new', roles: ['employee'], deny: [...ADMIN_ROLES, 'executor'] },
  { path: '/map', roles: ADMIN_ROLES },
  { path: '/notifications', roles: STAFF_ROLES },
  { path: '/profile' },
  { path: '/reports', roles: ADMIN_ROLES },
  { path: '/users', roles: ADMIN_ROLES },
] as const satisfies readonly RouteSpec[];

export type RoutePath = (typeof ROUTE_SPECS)[number]['path'];

export function specFor(path: RoutePath): RouteSpec {
  const spec = ROUTE_SPECS.find(s => s.path === path);
  if (!spec) throw new Error(`Нет маршрута ${path}`);
  return spec;
}

export function isAllowed(rule: AccessRule, me: ViewerOrNull): boolean {
  if (rule.roles && !hasRole(me, ...rule.roles)) return false;
  return !(rule.deny && hasRole(me, ...rule.deny));
}
