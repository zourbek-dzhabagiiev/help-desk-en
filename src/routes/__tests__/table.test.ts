import { describe, expect, it } from 'vitest';
import type { Role } from '@/domain/constants/roles';
import { isAllowed, ROUTE_SPECS, specFor } from '../table';

const as = (...roles: Role[]) => ({ id: 1, roles });

const open = (path: Parameters<typeof specFor>[0], ...roles: Role[]) =>
  isAllowed(specFor(path), as(...roles));

describe('права на маршруты', () => {
  it('«Создать» только у заявителя', () => {
    expect(open('/new', 'employee')).toBe(true);
    expect(open('/new', 'executor')).toBe(false);
    expect(open('/new', 'admin')).toBe(false);
    expect(open('/new', 'dispatcher')).toBe(false);
  });

  it('deny сильнее roles: заявитель с ролью администратора не создаёт заявки', () => {
    expect(open('/new', 'employee', 'admin')).toBe(false);
    expect(open('/new', 'employee', 'executor')).toBe(false);
  });

  it('карта, отчёты, пользователи — только администраторские роли', () => {
    for (const path of ['/map', '/reports', '/users'] as const) {
      expect(open(path, 'admin')).toBe(true);
      expect(open(path, 'dispatcher')).toBe(true);
      expect(open(path, 'manager')).toBe(true);
      expect(open(path, 'executor')).toBe(false);
      expect(open(path, 'employee')).toBe(false);
    }
  });

  it('уведомления: исполнитель и администраторы, но не заявитель', () => {
    expect(open('/notifications', 'executor')).toBe(true);
    expect(open('/notifications', 'manager')).toBe(true);
    expect(open('/notifications', 'employee')).toBe(false);
  });

  it('заявки, карточка и профиль открыты всем вошедшим', () => {
    for (const path of ['/', '/tickets', '/t/:id', '/profile'] as const) {
      for (const role of ['employee', 'executor', 'admin'] as const)
        expect(open(path, role)).toBe(true);
    }
  });

  it('без роли закрыто всё, где роли заданы', () => {
    expect(isAllowed(specFor('/map'), null)).toBe(false);
  });

  it('адреса не повторяются', () => {
    const paths = ROUTE_SPECS.map(s => s.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
