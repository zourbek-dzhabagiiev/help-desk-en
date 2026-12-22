import { describe, expect, it } from 'vitest';
import { rolePlan, visibleRoles, workingRole } from '../user-roles';

describe('workingRole', () => {
  it('любая административная роль считается администратором', () => {
    expect(workingRole(['employee', 'dispatcher'])).toBe('admin');
    expect(workingRole(['manager'])).toBe('admin');
  });

  it('администратор сильнее исполнителя', () => {
    expect(workingRole(['executor', 'admin'])).toBe('admin');
  });

  it('без рабочих ролей остаётся заявитель', () => {
    expect(workingRole(['employee'])).toBe('employee');
    expect(workingRole([])).toBe('employee');
  });
});

describe('rolePlan', () => {
  it('новая рабочая роль добавляется вместе с «Заявителем», старая снимается', () => {
    expect(rolePlan(['executor'], 'admin')).toEqual({
      add: ['admin', 'employee'],
      remove: ['executor'],
    });
  });

  it('«Заявитель» не снимается, даже когда выбран исполнитель', () => {
    expect(rolePlan(['employee', 'admin'], 'executor')).toEqual({
      add: ['executor'],
      remove: ['admin'],
    });
  });

  it('выбор заявителя снимает все рабочие роли', () => {
    expect(rolePlan(['employee', 'executor', 'dispatcher'], 'employee')).toEqual({
      add: [],
      remove: ['executor', 'dispatcher'],
    });
  });

  it('ничего не меняется, если роль уже стоит', () => {
    expect(rolePlan(['employee', 'executor'], 'executor')).toEqual({ add: [], remove: [] });
  });

  it('гостя не трогаем: он вне управляемых ролей', () => {
    expect(rolePlan(['guest'], 'employee')).toEqual({ add: ['employee'], remove: [] });
  });
});

describe('visibleRoles', () => {
  it('прячет «Заявителя», если есть другая роль', () => {
    expect(visibleRoles(['employee', 'executor'])).toEqual(['executor']);
  });

  it('единственную роль «Заявитель» оставляет', () => {
    expect(visibleRoles(['employee'])).toEqual(['employee']);
  });
});
