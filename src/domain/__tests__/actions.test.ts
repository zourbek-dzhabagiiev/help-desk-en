import { describe, expect, it } from 'vitest';
import { ACTIONS, actionsFor, type TicketAction } from '../actions';
import { STATUS, type Status } from '../constants/statuses';
import type { Role } from '../constants/roles';
import legacy from './actions.legacy.json';
import { makeMe, makeTicket } from './factories';

/* Снимок результатов таблицы ACTIONS из legacy/js/constants/actions.js
   на всех сочетаниях роли, статуса, исполнителя, числа переоткрытий и авторства заявки. */
const snapshot: Record<string, string[]> = legacy;

const ROLE_OF: Record<string, Role> = {
  applicant: 'employee',
  executor: 'executor',
  admin: 'admin',
};
const ASSIGNEE: Record<string, number | null> = { none: null, me: 10, other: 12 };

const describeAction = (a: TicketAction) =>
  `${a.label}|${a.key}|${a.primary ? 'p' : ''}${a.danger ? 'd' : ''}|${a.icon}`;

describe('actionsFor совпадает с эталоном из legacy', () => {
  it('снимок охватывает все сочетания', () => {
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

describe('actionsFor: смысловые проверки', () => {
  it('роль определяется по наивысшей: администратор важнее исполнителя', () => {
    const me = makeMe(['employee', 'executor', 'dispatcher'], 1);
    const keys = actionsFor(makeTicket({ status: 'new' }), me).map(a => a.key);
    expect(keys).toEqual(['assign', 'edit', 'link', 'cancel']);
  });

  it('исполнитель действий над заявкой не получает', () => {
    const me = makeMe(['executor'], 20);
    for (const status of Object.keys(STATUS) as Status[])
      expect(actionsFor(makeTicket({ status, assignee: 20 }), me)).toEqual([]);
  });

  it('заявитель принимает и переоткрывает только свою выполненную заявку', () => {
    const me = makeMe(['employee'], 10);
    const keys = (t: Parameters<typeof actionsFor>[0]) => actionsFor(t, me).map(a => a.key);
    expect(keys(makeTicket({ status: 'done', applicant: 10 }))).toEqual(['confirm', 'reopen']);
    expect(keys(makeTicket({ status: 'done', applicant: 10, reopen_count: 1 }))).toEqual([
      'confirm',
    ]);
    expect(keys(makeTicket({ status: 'done', applicant: 11 }))).toEqual([]);
  });

  it('возвращает копии: правки результата не портят таблицу', () => {
    const me = makeMe(['admin'], 1);
    const [first] = actionsFor(makeTicket({ status: 'new' }), me);
    expect(first).toBeDefined();
    if (first) first.label = 'испорчено';
    expect(ACTIONS.some(a => a.action.label === 'испорчено')).toBe(false);
  });
});
