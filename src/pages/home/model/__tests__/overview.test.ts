import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow, makeTicket } from '@/entities/ticket/testing';
import type { User } from '@/shared/auth';
import { buildOverview, greeting, loadTone, loadWidth } from '../overview';

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

const user = (id: number, over: Partial<User> = {}): User => ({
  id,
  name: `Name ${id}`,
  email: `u${id}@example.com`,
  phone: '',
  roles: ['executor'],
  status: 'active',
  ...over,
});

describe('administrator overview', () => {
  it('the queue is unassigned tickets, most urgent by response first', () => {
    const late = makeTicket({ id: 1, reaction_due_at: hoursFromNow(5) });
    const soon = makeTicket({ id: 2, reaction_due_at: hoursFromNow(1) });
    const taken = makeTicket({ id: 3, status: 'assigned', assignee: 20 });
    const { queue } = buildOverview([late, soon, taken], []);
    expect(queue.map(t => t.id)).toEqual([2, 1]);
  });

  it('overdue response is counted in the queue only', () => {
    const lateReact = makeTicket({ id: 1, reaction_due_at: hoursFromNow(-1) });
    const ok = makeTicket({ id: 2 });
    const { reactOver } = buildOverview([lateReact, ok], []);
    expect(reactOver.map(t => t.id)).toEqual([1]);
  });

  it('overdue resolution excludes unassigned tickets', () => {
    const noOne = makeTicket({ id: 1, due_at: hoursFromNow(-3) });
    const working = makeTicket({
      id: 2,
      status: 'in_progress',
      assignee: 20,
      due_at: hoursFromNow(-3),
    });
    const { over, inProgress } = buildOverview([noOne, working], []);
    expect(over.map(t => t.id)).toEqual([2]);
    expect(inProgress.map(t => t.id)).toEqual([2]);
  });

  it('pending approvals are users with the pending_approval status', () => {
    const { pending } = buildOverview(
      [],
      [user(1), user(2, { status: 'pending_approval', roles: ['employee'] })],
    );
    expect(pending.map(u => u.id)).toEqual([2]);
  });

  it('workload: the least busy technician first, the scale is at least four', () => {
    const tickets = [
      makeTicket({ id: 1, status: 'in_progress', assignee: 1 }),
      makeTicket({ id: 2, status: 'assigned', assignee: 1 }),
    ];
    const { load, maxLoad } = buildOverview(tickets, [user(1), user(2)]);
    expect(load.map(x => [x.user.id, x.total])).toEqual([
      [2, 0],
      [1, 2],
    ]);
    expect(maxLoad).toBe(4);
  });

  it('the scale grows with the largest workload', () => {
    const tickets = Array.from({ length: 6 }, (_, i) =>
      makeTicket({ id: i + 1, status: 'assigned', assignee: 1 }),
    );
    expect(buildOverview(tickets, [user(1)]).maxLoad).toBe(6);
  });
});

describe('workload labels', () => {
  it('tone: overdue outweighs being busy', () => {
    expect(loadTone({ over: 1, total: 1 })).toBe('bad');
    expect(loadTone({ over: 0, total: 4 })).toBe('warn');
    expect(loadTone({ over: 0, total: 3 })).toBe('');
  });

  it('the bar is never narrower than the minimum', () => {
    expect(loadWidth(0, 4)).toBe(4);
    expect(loadWidth(2, 4)).toBe(50);
    expect(loadWidth(6, 6)).toBe(100);
  });
});

describe('greeting', () => {
  it.each([
    [3, 'Good evening'],
    [5, 'Good morning'],
    [12, 'Good afternoon'],
    [18, 'Good evening'],
  ])('at %i o’clock: %s', (h, text) => expect(greeting(h)).toBe(text));
});
