import { describe, expect, it } from 'vitest';
import type { LoginResponseDto, UserDto } from '@/shared/api';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/shared/config';
import { createClient, memoryStorage, NOW } from './client';

const errorOf = async (r: Response) => (await r.json()) as { code?: string; errors?: object };

describe('demo API: sign-in', () => {
  it('lets in the three demo roles and returns their profiles', async () => {
    const api = createClient();
    const roles = [];
    for (const enter of [api.applicant, api.executor, api.admin]) {
      roles.push((await (await enter()).call<UserDto>('GET', '/auth/me/')).role_codes);
    }
    expect(roles).toEqual([['employee'], ['employee', 'executor'], ['employee', 'admin']]);
  });

  it('responds with codes the sign-in form understands', async () => {
    const anon = createClient().as('');
    const attempt = (email: string, password = DEMO_PASSWORD) =>
      anon.raw('POST', '/auth/login/', { body: { email, password } });
    expect((await attempt(DEMO_ACCOUNTS[0]?.email ?? '', 'wrong-pass')).status).toBe(401);
    expect((await errorOf(await attempt('newcomer@campus.example'))).code).toBe(
      'USER_NOT_APPROVED',
    );
    expect((await errorOf(await attempt('blocked@campus.example'))).code).toBe('USER_BLOCKED');
  });

  it('refreshes the access token and answers 401 without one', async () => {
    const api = createClient();
    const body = { email: DEMO_ACCOUNTS[0]?.email, password: DEMO_PASSWORD };
    const session = await api.as('').call<LoginResponseDto>('POST', '/auth/login/', { body });
    const next = await api
      .as('')
      .call<{ access: string }>('POST', '/auth/refresh/', { body: { refresh: session.refresh } });
    expect(await api.as(next.access).status('GET', '/auth/me/')).toBe(200);
    expect(await api.as('').status('GET', '/tickets/')).toBe(401);
  });

  it('sign-up creates an access request, and a taken email is a field error', async () => {
    const api = createClient();
    const body = { email: 'new@campus.example', password: 'password-1', full_name: 'New Person' };
    expect(await api.as('').status('POST', '/auth/register/', { body })).toBe(201);
    const again = await api.as('').raw('POST', '/auth/register/', { body });
    expect(again.status).toBe(400);
    expect((await errorOf(again)).errors).toHaveProperty('email');
    expect(api.storage.getItem('desk-en.demo')).not.toContain('password-1');
  });

  it('serves the consent text and reference data, and saves the profile', async () => {
    const api = createClient();
    expect(await api.as('').call('GET', '/consent/current/')).toHaveProperty('body');
    const me = await api.applicant();
    expect((await me.call<unknown[]>('GET', '/categories/')).length).toBeGreaterThan(5);
    expect((await me.call<unknown[]>('GET', '/locations/')).length).toBeGreaterThan(5);
    await me.call('PATCH', '/auth/me/', { body: { full_name: 'Other Name' } });
    expect((await me.call<UserDto>('GET', '/auth/me/')).full_name).toBe('Other Name');
    expect(await me.status('POST', '/auth/logout/', { body: {} })).toBe(204);
  });
});

describe('demo API: users', () => {
  it('are available to administrators only', async () => {
    const api = createClient();
    expect(await (await api.applicant()).status('GET', '/users/')).toBe(403);
    expect(await (await api.executor()).status('GET', '/users/')).toBe(403);
    expect(await (await api.admin()).status('GET', '/users/')).toBe(200);
  });

  it('approves, changes roles, and blocks', async () => {
    const api = createClient();
    const admin = await api.admin();
    const users = await admin.call<UserDto[]>('GET', '/users/');
    const id = users.find(u => u.email === 'newcomer@campus.example')?.id;
    await admin.call('POST', `/users/${id}/approve/`, { body: { role: 'employee' } });
    const added = await admin.call<UserDto>('POST', `/users/${id}/roles/`, {
      body: { role: 'executor' },
    });
    expect(added.role_codes).toContain('executor');
    const removed = await admin.call<UserDto>('DELETE', `/users/${id}/roles/executor/`);
    expect(removed.role_codes).toEqual(['employee']);
    const user = await api.login('newcomer@campus.example');
    await admin.call('POST', `/users/${id}/block/`);
    expect(await user.status('GET', '/auth/me/')).toBe(401);
  });
});

describe('demo API: storage', () => {
  it('changes survive a reload, and the data is regenerated after a day', async () => {
    const storage = memoryStorage();
    const first = await createClient(storage).applicant();
    await first.call('PATCH', '/auth/me/', { body: { full_name: 'Changed Name' } });
    const nameAt = async (now: number) => {
      const me = await createClient(storage, () => now).applicant();
      return (await me.call<UserDto>('GET', '/auth/me/')).full_name;
    };
    expect(await nameAt(NOW + 3600e3)).toBe('Changed Name');
    expect(await nameAt(NOW + 25 * 3600e3)).toBe(DEMO_ACCOUNTS[0]?.name);
  });

  it('corrupted or full storage doesn’t break the demo', async () => {
    const storage = memoryStorage();
    storage.setItem('desk-en.demo', '{not json');
    storage.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    const admin = await createClient(storage).admin();
    expect((await admin.tickets()).length).toBeGreaterThan(10);
  });
});
