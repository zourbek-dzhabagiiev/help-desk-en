import { describe, expect, it } from 'vitest';
import { rolePlan, visibleRoles, workingRole } from '../user-roles';

describe('workingRole', () => {
  it('any administrative role counts as administrator', () => {
    expect(workingRole(['employee', 'dispatcher'])).toBe('admin');
    expect(workingRole(['manager'])).toBe('admin');
  });

  it('administrator outranks technician', () => {
    expect(workingRole(['executor', 'admin'])).toBe('admin');
  });

  it('without working roles the user is a requester', () => {
    expect(workingRole(['employee'])).toBe('employee');
    expect(workingRole([])).toBe('employee');
  });
});

describe('rolePlan', () => {
  it('a new working role is added along with “Requester”, the old one is removed', () => {
    expect(rolePlan(['executor'], 'admin')).toEqual({
      add: ['admin', 'employee'],
      remove: ['executor'],
    });
  });

  it('“Requester” stays even when technician is picked', () => {
    expect(rolePlan(['employee', 'admin'], 'executor')).toEqual({
      add: ['executor'],
      remove: ['admin'],
    });
  });

  it('picking requester removes every working role', () => {
    expect(rolePlan(['employee', 'executor', 'dispatcher'], 'employee')).toEqual({
      add: [],
      remove: ['executor', 'dispatcher'],
    });
  });

  it('nothing changes if the role is already set', () => {
    expect(rolePlan(['employee', 'executor'], 'executor')).toEqual({ add: [], remove: [] });
  });

  it('leaves the guest role alone: it is not a managed role', () => {
    expect(rolePlan(['guest'], 'employee')).toEqual({ add: ['employee'], remove: [] });
  });
});

describe('visibleRoles', () => {
  it('hides “Requester” when there is another role', () => {
    expect(visibleRoles(['employee', 'executor'])).toEqual(['executor']);
  });

  it('keeps “Requester” when it is the only role', () => {
    expect(visibleRoles(['employee'])).toEqual(['employee']);
  });
});
