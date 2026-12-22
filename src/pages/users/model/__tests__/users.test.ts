import { describe, expect, it } from 'vitest';
import type { User } from '@/shared/auth/user';
import { userActions } from '../actions';
import { filterUsers, parseTab, tabCount, ticketCounts } from '../filter';

const user = (id: number, over: Partial<User> = {}): User => ({
  id,
  name: `Пользователь ${id}`,
  email: `u${id}@campus.ru`,
  phone: '',
  roles: ['employee'],
  status: 'active',
  ...over,
});

const active = user(1, { name: 'Анна Иванова', email: 'anna@campus.ru' });
const pending = user(2, { name: 'Берс', email: 'bers@campus.ru', status: 'pending_approval' });
const blocked = user(3, { name: 'Хади', email: 'hadi@campus.ru', status: 'blocked' });
const users = [active, pending, blocked];

describe('вкладки', () => {
  it('неизвестная вкладка превращается в «Все»', () => {
    expect(parseTab('pending')).toBe('pending');
    expect(parseTab('nope')).toBe('all');
    expect(parseTab(null)).toBe('all');
  });

  it('счётчики считаются по всем пользователям', () => {
    expect(tabCount(users, 'all')).toBe(3);
    expect(tabCount(users, 'pending')).toBe(1);
    expect(tabCount(users, 'blocked')).toBe(1);
  });
});

describe('filterUsers', () => {
  it('вкладка оставляет нужный статус', () => {
    expect(filterUsers(users, 'pending', '').map(u => u.id)).toEqual([2]);
    expect(filterUsers(users, 'blocked', '').map(u => u.id)).toEqual([3]);
  });

  it('ищет по имени и почте без учёта регистра', () => {
    expect(filterUsers(users, 'all', ' АННА ').map(u => u.id)).toEqual([1]);
    expect(filterUsers(users, 'all', 'hadi@').map(u => u.id)).toEqual([3]);
  });

  it('поиск действует внутри вкладки', () => {
    expect(filterUsers(users, 'pending', 'anna')).toEqual([]);
  });
});

describe('ticketCounts', () => {
  it('считает заявки заявителя и исполнителя, свою заявку один раз', () => {
    const counts = ticketCounts([
      { applicant: 1, assignee: 2 },
      { applicant: 1, assignee: 1 },
      { applicant: 'role:Служба', assignee: null },
    ]);
    expect(counts.get(1)).toBe(2);
    expect(counts.get(2)).toBe(1);
    expect(counts.get('role:Служба')).toBe(1);
    expect(counts.get(3)).toBeUndefined();
  });
});

describe('userActions', () => {
  const admin = user(10, { roles: ['admin'] });

  it('администратор подтверждает ожидающих', () => {
    expect(userActions(admin, pending)).toEqual(['approve']);
  });

  it('у активного можно менять роль и блокировать', () => {
    expect(userActions(admin, active)).toEqual(['roles', 'block']);
  });

  it('заблокированного не разблокировать: в API такого действия нет', () => {
    expect(userActions(admin, blocked)).toEqual([]);
  });

  it('над своим аккаунтом действий нет', () => {
    expect(userActions(admin, admin)).toEqual([]);
  });

  it('не администратору ничего не доступно', () => {
    expect(userActions(user(11, { roles: ['executor'] }), active)).toEqual([]);
    expect(userActions(null, active)).toEqual([]);
  });
});
