import { describe, expect, it } from 'vitest';
import { makeMe, makeTicket } from '@/entities/ticket/testing';
import type { Me } from '@/shared/auth';
import { searchTarget } from '../find-ticket';
import { isCurrent, splitForTabBar, visibleNav } from '../nav';

const me = (id: number, ...roles: Me['roles']): Me => makeMe(roles, id);

const paths = (items: { path: string }[]) => items.map(n => n.path);

describe('menu by role', () => {
  it('a requester sees “Tickets” and “Create”', () => {
    expect(paths(visibleNav(me(1, 'employee')))).toEqual(['/tickets', '/new']);
  });
  it('a technician sees only “Tickets”', () => {
    expect(paths(visibleNav(me(1, 'executor')))).toEqual(['/tickets']);
  });
  it('an administrator sees everything except “Create”', () => {
    expect(paths(visibleNav(me(1, 'admin')))).toEqual([
      '/',
      '/tickets',
      '/map',
      '/reports',
      '/users',
    ]);
  });
});

describe('phone tab bar', () => {
  it('“Create” comes first, the rest goes to “More”', () => {
    const { tabs, extra } = splitForTabBar(visibleNav(me(1, 'admin')));
    expect(paths(tabs)).toEqual(['/', '/tickets', '/map']);
    expect(paths(extra)).toEqual(['/reports', '/users']);
    expect(paths(splitForTabBar(visibleNav(me(1, 'employee'))).tabs)).toEqual(['/new', '/tickets']);
  });
});

describe('isCurrent', () => {
  it('Overview only on “/”', () => {
    expect(isCurrent('/', '/')).toBe(true);
    expect(isCurrent('/', '/tickets')).toBe(false);
  });
  it('a section stays highlighted on a nested path', () => {
    expect(isCurrent('/tickets', '/tickets')).toBe(true);
  });
});

describe('ticket search from the header', () => {
  const mine = makeTicket({ id: 7, number: 'TK-00042', applicant: 1 });
  const foreign = makeTicket({ id: 8, number: 'TK-00043', applicant: 2 });
  const tickets = [mine, foreign];

  it('finds your own ticket by full number or by digits', () => {
    expect(searchTarget(tickets, 'TK-00042', me(1, 'employee'))).toBe('/t/7');
    expect(searchTarget(tickets, '42', me(1, 'employee'))).toBe('/t/7');
  });
  it('doesn’t open someone else’s ticket but leads to the filtered list', () => {
    expect(searchTarget(tickets, '43', me(1, 'employee'))).toBe('/tickets?q=43');
  });
  it('an administrator finds any ticket', () => {
    expect(searchTarget(tickets, '43', me(9, 'admin'))).toBe('/t/8');
  });
  it('encodes the text', () => {
    expect(searchTarget(tickets, ' lamp ', me(1, 'employee'))).toBe(
      `/tickets?q=${encodeURIComponent('lamp')}`,
    );
  });
});
