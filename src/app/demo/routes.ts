import { isAdmin } from '@/entities/user/model/roles';
import type { DbUser } from './db';
import { ACTION_NAMES, runAction } from './handlers/actions';
import * as auth from './handlers/auth';
import { csv } from './handlers/export';
import * as extras from './handlers/extras';
import * as notifications from './handlers/notifications';
import * as reports from './handlers/reports';
import * as tickets from './handlers/tickets';
import * as users from './handlers/users';
import { ok, type Handler } from './http';
import { CATEGORIES, LOCATIONS } from './seed/refs';

export type Access = 'public' | 'user' | 'admin';

export interface Route {
  method: string;
  path: string[];
  access: Access;
  handler: Handler;
}

const route = (spec: string, handler: Handler, access: Access = 'user'): Route => {
  const [method = 'GET', path = '/'] = spec.split(' ');
  return { method, path: path.split('/').filter(Boolean), access, handler };
};

const admin = (spec: string, handler: Handler) => route(spec, handler, 'admin');

const ROUTES: Route[] = [
  route('POST /auth/login/', auth.login, 'public'),
  route('POST /auth/refresh/', auth.refresh, 'public'),
  route('POST /auth/register/', auth.register, 'public'),
  route('POST /auth/logout/', auth.logout),
  route('GET /auth/me/', auth.me),
  route('PATCH /auth/me/', auth.patchMe),
  route('GET /consent/current/', auth.consent, 'public'),
  route('GET /categories/', () => ok(CATEGORIES)),
  route('GET /locations/', () => ok(LOCATIONS)),
  route('GET /tickets/', tickets.list),
  route('POST /tickets/', tickets.create),
  route('GET /tickets/by-number/:number/', tickets.byNumber),
  route('GET /tickets/:id/', tickets.get),
  route('PATCH /tickets/:id/', tickets.edit),
  route('GET /tickets/:id/history/', tickets.history),
  ...ACTION_NAMES.map(name => route(`POST /tickets/:id/${name}/`, runAction(name))),
  route('POST /tickets/:id/comments/', extras.addComment),
  route('POST /tickets/:id/links/', extras.addLink),
  route('POST /tickets/:id/attachments/', extras.addFile),
  route('GET /attachments/:id/download/', extras.download),
  route('GET /notifications/', notifications.list),
  route('GET /notifications/unread-count/', notifications.unreadCount),
  route('POST /notifications/read-all/', notifications.markAllRead),
  route('POST /notifications/:id/read/', notifications.markRead),
  route('GET /notifications/preferences/', notifications.prefs),
  route('PATCH /notifications/preferences/', notifications.patchPrefs),
  admin('GET /users/', users.list),
  admin('POST /users/:id/approve/', users.approve),
  admin('POST /users/:id/block/', users.block),
  admin('POST /users/:id/roles/', users.addRole),
  admin('DELETE /users/:id/roles/:role/', users.removeRole),
  admin('GET /reports/summary/', reports.summary),
  admin('GET /reports/sla/', reports.sla),
  admin('GET /reports/categories/', reports.categories),
  admin('GET /reports/locations/', reports.locations),
  admin('GET /reports/executors/', reports.executors),
  admin('GET /reports/export/', csv),
];

export function matchRoute(method: string, pathname: string) {
  const parts = pathname
    .replace(/^\/api\/v1/, '')
    .split('/')
    .filter(Boolean);
  for (const r of ROUTES) {
    if (r.method !== method || r.path.length !== parts.length) continue;
    const params: Record<string, string> = {};
    const fits = r.path.every((segment, i) => {
      const part = parts[i] ?? '';
      if (!segment.startsWith(':')) return segment === part;
      params[segment.slice(1)] = decodeURIComponent(part);
      return true;
    });
    if (fits) return { route: r, params };
  }
  return null;
}

export const mayEnter = (access: Access, user: DbUser | undefined): boolean =>
  access === 'public' || (!!user && (access === 'user' || isAdmin(user)));
