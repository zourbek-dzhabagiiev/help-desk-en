import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadAccounts(dev: boolean) {
  vi.stubEnv('DEV', dev);
  vi.resetModules();
  return import('../demo-accounts');
}

describe('демо-аккаунты', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('в режиме разработки есть три роли и пароль', async () => {
    const { DEMO_ACCOUNTS, DEMO_PASSWORD } = await loadAccounts(true);
    expect(DEMO_ACCOUNTS.map(a => a.role)).toEqual(['Заявитель', 'Исполнитель', 'Администратор']);
    expect(DEMO_PASSWORD).not.toBe('');
  });

  it('в продакшен-сборке список и пароль пусты', async () => {
    const { DEMO_ACCOUNTS, DEMO_PASSWORD } = await loadAccounts(false);
    expect(DEMO_ACCOUNTS).toEqual([]);
    expect(DEMO_PASSWORD).toBe('');
  });
});
