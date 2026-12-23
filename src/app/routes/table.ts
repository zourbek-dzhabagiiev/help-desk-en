import { ADMIN_ROLES, STAFF_ROLES, type Role } from '@/shared/config';
import { hasRole, type ViewerOrNull } from '@/entities/user';

export interface AccessRule {
  /* Any one of these roles is enough */
  roles?: readonly Role[];
  /* Any of these roles blocks the section, even if a role from `roles` matches */
  deny?: readonly Role[];
}

export interface RouteSpec extends AccessRule {
  path: string;
  public?: boolean;
  /* The menu section highlighted on this screen */
  nav?: string;
}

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
  if (!spec) throw new Error(`No route ${path}`);
  return spec;
}

export function isAllowed(rule: AccessRule, me: ViewerOrNull): boolean {
  if (rule.roles && !hasRole(me, ...rule.roles)) return false;
  return !(rule.deny && hasRole(me, ...rule.deny));
}
