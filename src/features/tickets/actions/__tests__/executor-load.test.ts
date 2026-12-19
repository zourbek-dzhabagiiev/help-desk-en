import { describe, expect, it } from 'vitest';
import { makeTicket } from '@/domain/__tests__/factories';
import type { User } from '@/domain/types';
import { executorLoad, loadText } from '../executor-load';

const user = (id: number, over: Partial<User> = {}): User => ({
  id,
  name: `Исполнитель ${id}`,
  email: '',
  phone: '',
  roles: ['executor'],
  status: 'active',
  ...over,
});

describe('загрузка исполнителей', () => {
  const users = [
    user(1),
    user(2),
    user(3, { status: 'blocked' }),
    user(4, { roles: ['employee'] }),
  ];
  const tickets = [
    makeTicket({ id: 1, status: 'in_progress', assignee: 1, due_at: '2000-01-01T00:00:00Z' }),
    makeTicket({ id: 2, status: 'assigned', assignee: 1, due_at: '2999-01-01T00:00:00Z' }),
    makeTicket({ id: 3, status: 'closed', assignee: 1 }),
    makeTicket({ id: 4, status: 'in_progress', assignee: 2, due_at: '2999-01-01T00:00:00Z' }),
  ];

  it('берёт только активных исполнителей, самого свободного — первым', () => {
    const rows = executorLoad(users, tickets);
    expect(rows.map(r => r.user.id)).toEqual([2, 1]);
  });

  it('считает «в работе», «ждёт», просроченные; закрытые не в счёте', () => {
    const [, first] = executorLoad(users, tickets);
    expect(first).toMatchObject({ prog: 1, wait: 1, over: 1, total: 2 });
  });

  it('подпись нагрузки склоняет слова и добавляет просрочки', () => {
    const [free, busy] = executorLoad(users, tickets);
    expect(loadText(free!)).toBe('1 в работе, 0 ждут начала');
    expect(loadText(busy!)).toBe('1 в работе, 1 ждёт начала, 1 просрочено');
  });
});
