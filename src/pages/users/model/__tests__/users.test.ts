import { describe, expect, it } from 'vitest';
import type { User } from '@/shared/auth';
import { userActions } from '../actions';
import { filterUsers, parseTab, tabCount, ticketCounts } from '../filter';

const user = (id: number, over: Partial<User> = {}): User => ({
  id,
  name: `User ${id}`,
  email: `u${id}@campus.example`,
  phone: '',
  roles: ['employee'],
  status: 'active',
  ...over,
});

const active = user(1, { name: 'Anna Ivers', email: 'anna@campus.example' });
const pending = user(2, { name: 'Ben', email: 'ben@campus.example', status: 'pending_approval' });
const blocked = user(3, { name: 'Hannah', email: 'hannah@campus.example', status: 'blocked' });
const users = [active, pending, blocked];

describe('tabs', () => {
  it('an unknown tab turns into “All”', () => {
    expect(parseTab('pending')).toBe('pending');
    expect(parseTab('nope')).toBe('all');
    expect(parseTab(null)).toBe('all');
  });

  it('counters are computed over all users', () => {
    expect(tabCount(users, 'all')).toBe(3);
    expect(tabCount(users, 'pending')).toBe(1);
    expect(tabCount(users, 'blocked')).toBe(1);
  });
});

describe('filterUsers', () => {
  it('a tab keeps the matching status', () => {
    expect(filterUsers(users, 'pending', '').map(u => u.id)).toEqual([2]);
    expect(filterUsers(users, 'blocked', '').map(u => u.id)).toEqual([3]);
  });

  it('searches by name and email ignoring case', () => {
    expect(filterUsers(users, 'all', ' IVERS ').map(u => u.id)).toEqual([1]);
    expect(filterUsers(users, 'all', 'hannah@').map(u => u.id)).toEqual([3]);
  });

  it('search works within the tab', () => {
    expect(filterUsers(users, 'pending', 'anna')).toEqual([]);
  });
});

describe('ticketCounts', () => {
  it('counts tickets of the requester and technician, one’s own ticket once', () => {
    const counts = ticketCounts([
      { applicant: 1, assignee: 2 },
      { applicant: 1, assignee: 1 },
      { applicant: 'role:Campus services', assignee: null },
    ]);
    expect(counts.get(1)).toBe(2);
    expect(counts.get(2)).toBe(1);
    expect(counts.get('role:Campus services')).toBe(1);
    expect(counts.get(3)).toBeUndefined();
  });
});

describe('userActions', () => {
  const admin = user(10, { roles: ['admin'] });

  it('the administrator approves pending ones', () => {
    expect(userActions(admin, pending)).toEqual(['approve']);
  });

  it('an active one can have the role changed and be blocked', () => {
    expect(userActions(admin, active)).toEqual(['roles', 'block']);
  });

  it('a blocked one can’t be unblocked: the API has no such action', () => {
    expect(userActions(admin, blocked)).toEqual([]);
  });

  it('there are no actions on one’s own account', () => {
    expect(userActions(admin, admin)).toEqual([]);
  });

  it('nothing is available to non-administrators', () => {
    expect(userActions(user(11, { roles: ['executor'] }), active)).toEqual([]);
    expect(userActions(null, active)).toEqual([]);
  });
});
