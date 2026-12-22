import { describe, expect, it } from 'vitest';
import type { LoginResponseDto, UserDto } from '@/shared/api/dto';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/shared/config/demo-accounts';
import { createClient, memoryStorage, NOW } from './client';

const errorOf = async (r: Response) => (await r.json()) as { code?: string; errors?: object };

describe('демо-API: вход', () => {
  it('пускает три демо-роли и отдаёт их профиль', async () => {
    const api = createClient();
    const roles = [];
    for (const enter of [api.applicant, api.executor, api.admin]) {
      roles.push((await (await enter()).call<UserDto>('GET', '/auth/me/')).role_codes);
    }
    expect(roles).toEqual([['employee'], ['employee', 'executor'], ['employee', 'admin']]);
  });

  it('отвечает кодами, которые понимает форма входа', async () => {
    const anon = createClient().as('');
    const attempt = (email: string, password = DEMO_PASSWORD) =>
      anon.raw('POST', '/auth/login/', { body: { email, password } });
    expect((await attempt(DEMO_ACCOUNTS[0]?.email ?? '', 'wrong-pass')).status).toBe(401);
    expect((await errorOf(await attempt('newcomer@campus.ru'))).code).toBe('USER_NOT_APPROVED');
    expect((await errorOf(await attempt('blocked@campus.ru'))).code).toBe('USER_BLOCKED');
  });

  it('обновляет access по refresh, а без токена отвечает 401', async () => {
    const api = createClient();
    const body = { email: DEMO_ACCOUNTS[0]?.email, password: DEMO_PASSWORD };
    const session = await api.as('').call<LoginResponseDto>('POST', '/auth/login/', { body });
    const next = await api
      .as('')
      .call<{ access: string }>('POST', '/auth/refresh/', { body: { refresh: session.refresh } });
    expect(await api.as(next.access).status('GET', '/auth/me/')).toBe(200);
    expect(await api.as('').status('GET', '/tickets/')).toBe(401);
  });

  it('регистрация создаёт заявку на доступ, занятая почта — ошибка поля', async () => {
    const api = createClient();
    const body = { email: 'new@campus.ru', password: 'password-1', full_name: 'Новый Человек' };
    expect(await api.as('').status('POST', '/auth/register/', { body })).toBe(201);
    const again = await api.as('').raw('POST', '/auth/register/', { body });
    expect(again.status).toBe(400);
    expect((await errorOf(again)).errors).toHaveProperty('email');
    expect(api.storage.getItem('desk.demo')).not.toContain('password-1');
  });

  it('отдаёт согласие, справочники и сохраняет профиль', async () => {
    const api = createClient();
    expect(await api.as('').call('GET', '/consent/current/')).toHaveProperty('body');
    const me = await api.applicant();
    expect((await me.call<unknown[]>('GET', '/categories/')).length).toBeGreaterThan(5);
    expect((await me.call<unknown[]>('GET', '/locations/')).length).toBeGreaterThan(5);
    await me.call('PATCH', '/auth/me/', { body: { full_name: 'Другое Имя' } });
    expect((await me.call<UserDto>('GET', '/auth/me/')).full_name).toBe('Другое Имя');
    expect(await me.status('POST', '/auth/logout/', { body: {} })).toBe(204);
  });
});

describe('демо-API: пользователи', () => {
  it('доступны только администратору', async () => {
    const api = createClient();
    expect(await (await api.applicant()).status('GET', '/users/')).toBe(403);
    expect(await (await api.executor()).status('GET', '/users/')).toBe(403);
    expect(await (await api.admin()).status('GET', '/users/')).toBe(200);
  });

  it('подтверждает, меняет роли и блокирует', async () => {
    const api = createClient();
    const admin = await api.admin();
    const users = await admin.call<UserDto[]>('GET', '/users/');
    const id = users.find(u => u.email === 'newcomer@campus.ru')?.id;
    await admin.call('POST', `/users/${id}/approve/`, { body: { role: 'employee' } });
    const added = await admin.call<UserDto>('POST', `/users/${id}/roles/`, {
      body: { role: 'executor' },
    });
    expect(added.role_codes).toContain('executor');
    const removed = await admin.call<UserDto>('DELETE', `/users/${id}/roles/executor/`);
    expect(removed.role_codes).toEqual(['employee']);
    const user = await api.login('newcomer@campus.ru');
    await admin.call('POST', `/users/${id}/block/`);
    expect(await user.status('GET', '/auth/me/')).toBe(401);
  });
});

describe('демо-API: хранение', () => {
  it('изменения переживают перезагрузку, а через сутки данные создаются заново', async () => {
    const storage = memoryStorage();
    const first = await createClient(storage).applicant();
    await first.call('PATCH', '/auth/me/', { body: { full_name: 'Изменённое Имя' } });
    const nameAt = async (now: number) => {
      const me = await createClient(storage, () => now).applicant();
      return (await me.call<UserDto>('GET', '/auth/me/')).full_name;
    };
    expect(await nameAt(NOW + 3600e3)).toBe('Изменённое Имя');
    expect(await nameAt(NOW + 25 * 3600e3)).toBe(DEMO_ACCOUNTS[0]?.name);
  });

  it('испорченное или переполненное хранилище не ломает демо', async () => {
    const storage = memoryStorage();
    storage.setItem('desk.demo', '{не json');
    storage.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    const admin = await createClient(storage).admin();
    expect((await admin.tickets()).length).toBeGreaterThan(10);
  });
});
