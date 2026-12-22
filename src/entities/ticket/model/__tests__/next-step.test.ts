import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STATUS, type Status } from '@/shared/config/statuses';
import { nextStep } from '../sla';
import type { User } from '@/shared/auth/user';
import { makeMe, makeTicket, NOW } from '../../testing/factories';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());
describe('nextStep', () => {
  const executor: User = makeMe(['executor'], 20);
  const find = (id: number | string | null) => (id === 20 ? executor : undefined);
  const admin = makeMe(['admin'], 1);
  const exec = makeMe(['executor'], 20);
  const applicant = makeMe(['employee'], 10);

  it.each(['new', 'reopened'] as const)('%s: назначить исполнителя', status => {
    const t = makeTicket({ status });
    expect(nextStep(t, admin, find)).toEqual({
      what: 'Назначить исполнителя',
      who: 'Администратор',
      mine: true,
    });
    expect(nextStep(t, applicant, find).mine).toBe(false);
    expect(nextStep(t, exec, find).mine).toBe(false);
  });

  it('assigned: берёт в работу исполнитель, его отметка mine', () => {
    const t = makeTicket({ status: 'assigned', assignee: 20 });
    expect(nextStep(t, exec, find)).toEqual({
      what: 'Взять в работу',
      who: 'Пользователь',
      mine: true,
    });
    expect(nextStep(t, admin, find).mine).toBe(false);
  });

  it('заявителю исполнитель показывается по роли', () => {
    const t = makeTicket({ status: 'in_progress', assignee: 20 });
    expect(nextStep(t, applicant, find)).toEqual({
      what: 'Выполнить работы',
      who: 'Исполнитель',
      mine: false,
    });
  });

  it('исполнитель неизвестен — who пуст', () => {
    const t = makeTicket({ status: 'assigned', assignee: 99 });
    expect(nextStep(t, admin, find).who).toBeUndefined();
  });

  it('done: проверить и закрыть', () => {
    expect(nextStep(makeTicket({ status: 'done' }), admin, find)).toEqual({
      what: 'Работы выполнены, проверить и закрыть',
      who: 'Администратор',
      mine: true,
    });
  });

  it('closed: с оценкой и без', () => {
    expect(nextStep(makeTicket({ status: 'closed', rating: 4 }), admin, find).what).toBe(
      'Закрыта с оценкой 4 из 5',
    );
    expect(nextStep(makeTicket({ status: 'closed' }), admin, find)).toEqual({
      what: 'Заявка закрыта',
      who: '',
      mine: false,
    });
  });

  it('cancelled', () => {
    expect(nextStep(makeTicket({ status: 'cancelled' }), admin, find).what).toBe('Заявка отменена');
  });

  it('покрывает все статусы без исключений', () => {
    for (const status of Object.keys(STATUS) as Status[])
      expect(() => nextStep(makeTicket({ status }), null, find)).not.toThrow();
  });
});
