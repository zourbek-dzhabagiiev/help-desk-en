import type { TicketDetailDto, TicketListDto } from '@/shared/api/dto';
import { createDemoApi } from '../api';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/shared/config/demo-accounts';

export const NOW = Date.parse('2026-12-21T09:00:00Z');

export function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

interface CallOptions {
  body?: unknown;
  form?: FormData;
}

export function createClient(storage = memoryStorage(), now = () => NOW) {
  const api = createDemoApi({ storage, now });

  const send = (token: string, method: string, path: string, opts: CallOptions = {}) =>
    api(new URL('https://demo.invalid/api/v1' + path), {
      method,
      headers: token ? { Authorization: 'Bearer ' + token } : {},
      body: opts.form ?? (opts.body === undefined ? undefined : JSON.stringify(opts.body)),
    });

  const as = (token: string) => {
    const call = async <T>(method: string, path: string, opts?: CallOptions): Promise<T> => {
      const r = await send(token, method, path, opts);
      if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${await r.text()}`);
      return (r.status === 204 ? null : await r.json()) as T;
    };
    return {
      call,
      raw: (method: string, path: string, opts?: CallOptions) => send(token, method, path, opts),
      status: async (method: string, path: string, opts?: CallOptions) =>
        (await send(token, method, path, opts)).status,
      tickets: () => call<TicketListDto[]>('GET', '/tickets/'),
      ticket: (id: number) => call<TicketDetailDto>('GET', `/tickets/${id}/`),
    };
  };

  const login = async (email: string, password = DEMO_PASSWORD) => {
    const body = { email, password };
    const d = await as('').call<{ access: string }>('POST', '/auth/login/', { body });
    return as(d.access);
  };

  const [applicant, executor, admin] = DEMO_ACCOUNTS.map(a => () => login(a.email));
  if (!applicant || !executor || !admin) throw new Error('Нет демо-аккаунтов');
  return { as, login, applicant, executor, admin, storage };
}
