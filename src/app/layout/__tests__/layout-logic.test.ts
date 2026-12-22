import { describe, expect, it } from 'vitest';
import { makeMe, makeTicket } from '@/entities/ticket/testing/factories';
import type { Me } from '@/shared/auth/user';
import { searchTarget } from '../find-ticket';
import { isCurrent, splitForTabBar, visibleNav } from '../nav';

const me = (id: number, ...roles: Me['roles']): Me => makeMe(roles, id);

const paths = (items: { path: string }[]) => items.map(n => n.path);

describe('меню по ролям', () => {
  it('заявитель видит «Заявки» и «Создать»', () => {
    expect(paths(visibleNav(me(1, 'employee')))).toEqual(['/tickets', '/new']);
  });
  it('исполнитель видит только «Заявки»', () => {
    expect(paths(visibleNav(me(1, 'executor')))).toEqual(['/tickets']);
  });
  it('администратор видит всё, кроме «Создать»', () => {
    expect(paths(visibleNav(me(1, 'admin')))).toEqual([
      '/',
      '/tickets',
      '/map',
      '/reports',
      '/users',
    ]);
  });
});

describe('нижняя панель телефона', () => {
  it('«Создать» первой, остальное в «Ещё»', () => {
    const { tabs, extra } = splitForTabBar(visibleNav(me(1, 'admin')));
    expect(paths(tabs)).toEqual(['/', '/tickets', '/map']);
    expect(paths(extra)).toEqual(['/reports', '/users']);
    expect(paths(splitForTabBar(visibleNav(me(1, 'employee'))).tabs)).toEqual(['/new', '/tickets']);
  });
});

describe('isCurrent', () => {
  it('Обзор только на «/»', () => {
    expect(isCurrent('/', '/')).toBe(true);
    expect(isCurrent('/', '/tickets')).toBe(false);
  });
  it('раздел подсвечен и на вложенном адресе', () => {
    expect(isCurrent('/tickets', '/tickets')).toBe(true);
  });
});

describe('поиск заявки из шапки', () => {
  const mine = makeTicket({ id: 7, number: 'TK-00042', applicant: 1 });
  const foreign = makeTicket({ id: 8, number: 'TK-00043', applicant: 2 });
  const tickets = [mine, foreign];

  it('находит свою заявку по номеру целиком и по цифрам', () => {
    expect(searchTarget(tickets, 'TK-00042', me(1, 'employee'))).toBe('/t/7');
    expect(searchTarget(tickets, '42', me(1, 'employee'))).toBe('/t/7');
  });
  it('чужую заявку не открывает, а ведёт в список с фильтром', () => {
    expect(searchTarget(tickets, '43', me(1, 'employee'))).toBe('/tickets?q=43');
  });
  it('администратор находит любую', () => {
    expect(searchTarget(tickets, '43', me(9, 'admin'))).toBe('/t/8');
  });
  it('текст кодируется', () => {
    expect(searchTarget(tickets, ' лампа ', me(1, 'employee'))).toBe(
      `/tickets?q=${encodeURIComponent('лампа')}`,
    );
  });
});
