import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STATUS, type Status } from '@/shared/config';
import { nextStep } from '../sla';
import type { User } from '@/shared/auth';
import { makeMe, makeTicket, NOW } from '../../testing';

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

  it.each(['new', 'reopened'] as const)('%s: assign a technician', status => {
    const t = makeTicket({ status });
    expect(nextStep(t, admin, find)).toEqual({
      what: 'Assign technician',
      who: 'Administrator',
      mine: true,
    });
    expect(nextStep(t, applicant, find).mine).toBe(false);
    expect(nextStep(t, exec, find).mine).toBe(false);
  });

  it('assigned: the technician starts work and it is marked mine', () => {
    const t = makeTicket({ status: 'assigned', assignee: 20 });
    expect(nextStep(t, exec, find)).toEqual({
      what: 'Start work',
      who: 'User',
      mine: true,
    });
    expect(nextStep(t, admin, find).mine).toBe(false);
  });

  it('requesters see the technician by role', () => {
    const t = makeTicket({ status: 'in_progress', assignee: 20 });
    expect(nextStep(t, applicant, find)).toEqual({
      what: 'Do the work',
      who: 'Technician',
      mine: false,
    });
  });

  it('unknown technician leaves who empty', () => {
    const t = makeTicket({ status: 'assigned', assignee: 99 });
    expect(nextStep(t, admin, find).who).toBeUndefined();
  });

  it('done: review and close', () => {
    expect(nextStep(makeTicket({ status: 'done' }), admin, find)).toEqual({
      what: 'Work is done, review and close',
      who: 'Administrator',
      mine: true,
    });
  });

  it('closed: with and without a rating', () => {
    expect(nextStep(makeTicket({ status: 'closed', rating: 4 }), admin, find).what).toBe(
      'Closed, rated 4 out of 5',
    );
    expect(nextStep(makeTicket({ status: 'closed' }), admin, find)).toEqual({
      what: 'Ticket closed',
      who: '',
      mine: false,
    });
  });

  it('cancelled', () => {
    expect(nextStep(makeTicket({ status: 'cancelled' }), admin, find).what).toBe('Ticket canceled');
  });

  it('covers every status without throwing', () => {
    for (const status of Object.keys(STATUS) as Status[])
      expect(() => nextStep(makeTicket({ status }), null, find)).not.toThrow();
  });
});
