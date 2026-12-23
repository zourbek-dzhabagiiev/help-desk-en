import { describe, expect, it } from 'vitest';
import type { Role } from '@/shared/config';
import { isAllowed, ROUTE_SPECS, specFor } from '../table';

const as = (...roles: Role[]) => ({ id: 1, roles });

const open = (path: Parameters<typeof specFor>[0], ...roles: Role[]) =>
  isAllowed(specFor(path), as(...roles));

describe('route permissions', () => {
  it('“Create” is for requesters only', () => {
    expect(open('/new', 'employee')).toBe(true);
    expect(open('/new', 'executor')).toBe(false);
    expect(open('/new', 'admin')).toBe(false);
    expect(open('/new', 'dispatcher')).toBe(false);
  });

  it('deny beats roles: a requester with an administrator role can’t create tickets', () => {
    expect(open('/new', 'employee', 'admin')).toBe(false);
    expect(open('/new', 'employee', 'executor')).toBe(false);
  });

  it('map, reports, and users are for administrative roles only', () => {
    for (const path of ['/map', '/reports', '/users'] as const) {
      expect(open(path, 'admin')).toBe(true);
      expect(open(path, 'dispatcher')).toBe(true);
      expect(open(path, 'manager')).toBe(true);
      expect(open(path, 'executor')).toBe(false);
      expect(open(path, 'employee')).toBe(false);
    }
  });

  it('notifications: technicians and administrators, but not requesters', () => {
    expect(open('/notifications', 'executor')).toBe(true);
    expect(open('/notifications', 'manager')).toBe(true);
    expect(open('/notifications', 'employee')).toBe(false);
  });

  it('the ticket list, ticket page, and profile are open to anyone signed in', () => {
    for (const path of ['/', '/tickets', '/t/:id', '/profile'] as const) {
      for (const role of ['employee', 'executor', 'admin'] as const)
        expect(open(path, role)).toBe(true);
    }
  });

  it('without a role, everything with required roles is closed', () => {
    expect(isAllowed(specFor('/map'), null)).toBe(false);
  });

  it('paths are unique', () => {
    const paths = ROUTE_SPECS.map(s => s.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
