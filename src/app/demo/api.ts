import type { KeyValueStore } from '@/shared/config/api';
import type { Db, DbUser } from './db';
import { ACCESS_PREFIX } from './handlers/auth';
import { ok, Refusal, refuse, type Ctx } from './http';
import { matchRoute, mayEnter } from './routes';
import { defaultPrefs } from './seed/users';
import { openStore } from './store';

interface DemoOptions {
  storage: KeyValueStore;
  now?: () => number;
}

const GUEST: DbUser = {
  id: 0,
  email: '',
  full_name: '',
  phone: '',
  roles: ['guest'],
  status: 'active',
  prefs: defaultPrefs(),
};

function userOf(db: Db, init: RequestInit): DbUser | undefined {
  const header = new Headers(init.headers).get('authorization') ?? '';
  const token = header.replace(/^Bearer /, '');
  if (!token.startsWith(ACCESS_PREFIX)) return undefined;
  const id = Number(token.slice(ACCESS_PREFIX.length));
  return db.users.find(u => u.id === id && u.status === 'active');
}

function handle(url: URL, init: RequestInit, base: Pick<Ctx, 'db' | 'now' | 'files'>): Response {
  const found = matchRoute(init.method ?? 'GET', url.pathname);
  if (!found) return refuse(404, 'The demo API has no such endpoint');
  const user = userOf(base.db, init);
  if (found.route.access !== 'public' && !user) refuse(401, 'Sign in first.');
  if (!mayEnter(found.route.access, user)) refuse(403, 'You don’t have permission to do this.');
  return found.route.handler({
    ...base,
    me: user ?? GUEST,
    params: found.params,
    query: url.searchParams,
    body: typeof init.body === 'string' ? (JSON.parse(init.body) as Ctx['body']) : {},
    form: init.body instanceof FormData ? init.body : null,
  });
}

/* Stands in for the server: accepts the same requests as the REST API and returns a Response */
export function createDemoApi({ storage, now = Date.now }: DemoOptions) {
  const store = openStore(storage, now);
  const files = new Map<number, Blob>();
  return async (url: URL, init: RequestInit = {}): Promise<Response> => {
    try {
      const response = handle(url, init, { db: store.db(), now: now(), files });
      if ((init.method ?? 'GET') !== 'GET') store.save();
      return response;
    } catch (e) {
      if (!(e instanceof Refusal)) throw e;
      return ok({ status: e.status, detail: e.detail, ...e.extra }, e.status);
    }
  };
}
