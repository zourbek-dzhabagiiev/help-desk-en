import { describe, expect, it } from 'vitest';
import { makeTicket } from '@/entities/ticket/testing';
import type { User } from '@/shared/auth';
import { executorLoad, loadText } from '../executor-load';

const user = (id: number, over: Partial<User> = {}): User => ({
  id,
  name: `Technician ${id}`,
  email: '',
  phone: '',
  roles: ['executor'],
  status: 'active',
  ...over,
});

describe('technician workload', () => {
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

  it('takes only active technicians, the least busy first', () => {
    const rows = executorLoad(users, tickets);
    expect(rows.map(r => r.user.id)).toEqual([2, 1]);
  });

  it('counts in progress, waiting and overdue tickets, skipping closed ones', () => {
    const [, first] = executorLoad(users, tickets);
    expect(first).toMatchObject({ prog: 1, wait: 1, over: 1, total: 2 });
  });

  it('the workload label adds the overdue count', () => {
    expect(executorLoad(users, tickets).map(loadText)).toEqual([
      '1 in progress, 0 waiting to start',
      '1 in progress, 1 waiting to start, 1 overdue',
    ]);
  });
});
