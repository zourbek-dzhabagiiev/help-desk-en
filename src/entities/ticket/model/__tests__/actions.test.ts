import { describe, expect, it } from 'vitest';
import { ACTIONS, actionsFor, type TicketAction } from '../actions';
import { STATUS, type Status, type Role } from '@/shared/config';
import saved from './actions.snapshot.json';
import { makeMe, makeTicket } from '../../testing';

/* Reference results of the ACTIONS table for every combination of role, status, technician, reopen count and ticket authorship. */
const snapshot: Record<string, string[]> = saved;

const ROLE_OF: Record<string, Role> = {
  applicant: 'employee',
  executor: 'executor',
  admin: 'admin',
};
const ASSIGNEE: Record<string, number | null> = { none: null, me: 10, other: 12 };

const describeAction = (a: TicketAction) =>
  `${a.label}|${a.key}|${a.primary ? 'p' : ''}${a.danger ? 'd' : ''}|${a.icon}`;

describe('actionsFor matches the snapshot', () => {
  it('the snapshot covers every combination', () => {
    expect(Object.keys(snapshot)).toHaveLength(3 * Object.keys(STATUS).length * 3 * 2 * 2);
  });

  it.each(Object.entries(snapshot))('%s', (key, expected) => {
    const [role = '', status = '', assignee = '', reopen = '', authorship = ''] = key.split(':');
    const me = makeMe([ROLE_OF[role] ?? 'guest'], 10);
    const t = makeTicket({
      status: status as Status,
      assignee: ASSIGNEE[assignee] ?? null,
      reopen_count: Number(reopen),
      applicant: authorship === 'mine' ? 10 : 11,
    });
    expect(actionsFor(t, me).map(describeAction)).toEqual(expected);
  });
});

describe('actionsFor: behavior checks', () => {
  it('the highest role wins: administrator outranks technician', () => {
    const me = makeMe(['employee', 'executor', 'dispatcher'], 1);
    const keys = actionsFor(makeTicket({ status: 'new' }), me).map(a => a.key);
    expect(keys).toEqual(['assign', 'edit', 'link', 'cancel']);
  });

  it('a technician gets no ticket actions', () => {
    const me = makeMe(['executor'], 20);
    for (const status of Object.keys(STATUS) as Status[])
      expect(actionsFor(makeTicket({ status, assignee: 20 }), me)).toEqual([]);
  });

  it('a requester accepts and reopens only their own completed ticket', () => {
    const me = makeMe(['employee'], 10);
    const keys = (t: Parameters<typeof actionsFor>[0]) => actionsFor(t, me).map(a => a.key);
    expect(keys(makeTicket({ status: 'done', applicant: 10 }))).toEqual(['confirm', 'reopen']);
    expect(keys(makeTicket({ status: 'done', applicant: 10, reopen_count: 1 }))).toEqual([
      'confirm',
    ]);
    expect(keys(makeTicket({ status: 'done', applicant: 11 }))).toEqual([]);
  });

  it('returns copies: editing the result leaves the table intact', () => {
    const me = makeMe(['admin'], 1);
    const [first] = actionsFor(makeTicket({ status: 'new' }), me);
    expect(first).toBeDefined();
    if (first) first.label = 'broken';
    expect(ACTIONS.some(a => a.action.label === 'broken')).toBe(false);
  });
});
