import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/config/api', () => ({
  API_BASE: 'http://test/api/v1',
  AUTH_KEY: 'desk-en.auth',
  IS_DEMO: false,
}));

const unauthorized = () => new Response('{}', { status: 401 });

/* /auth/me/ returns 401; the token refresh returns whatever the test sets */
async function requestWithRefresh(refresh: () => Response) {
  const data = new Map([['desk-en.auth', '{"access":"a","refresh":"r"}']]);
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
  vi.stubGlobal('fetch', async (url: URL | string) =>
    String(url).endsWith('/auth/refresh/') ? refresh() : unauthorized(),
  );
  vi.resetModules();
  const { request } = await import('../client');
  const error = await request('/auth/me/').then(
    () => null,
    (e: unknown) => e,
  );
  return { error, kept: data.has('desk-en.auth') };
}

describe('session refresh', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('a refused refresh ends the session', async () => {
    const { error, kept } = await requestWithRefresh(unauthorized);
    expect(error).toMatchObject({ code: 'SESSION_EXPIRED' });
    expect(kept).toBe(false);
  });

  it('a network failure during refresh keeps the tokens', async () => {
    const { error, kept } = await requestWithRefresh(() => {
      throw new TypeError('offline');
    });
    expect(error).toMatchObject({ status: 0 });
    expect(kept).toBe(true);
  });

  it('a server error during refresh keeps the tokens', async () => {
    const { error, kept } = await requestWithRefresh(() => new Response('', { status: 503 }));
    expect(error).toMatchObject({ status: 503 });
    expect(kept).toBe(true);
  });
});
