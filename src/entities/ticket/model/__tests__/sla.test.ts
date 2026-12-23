import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Status } from '@/shared/config';
import { dueLine, isOverdue, isReactOverdue, slaOf } from '../sla';
import { hoursFromNow, makeTicket, NOW } from '../../testing';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('slaOf', () => {
  it('both parts are off without deadlines', () => {
    const s = slaOf(makeTicket({ reaction_due_at: null, due_at: null }));
    expect(s.reaction).toEqual({ state: 'off', text: '—' });
    expect(s.exec).toEqual({ state: 'off', text: '—' });
  });

  it('running deadline: “… left” and ok tone', () => {
    const s = slaOf(makeTicket({ created_at: hoursFromNow(-2), due_at: hoursFromNow(22) }));
    expect(s.exec).toMatchObject({ state: 'run', cls: 'ok', text: '22h left' });
  });

  it('warns when an hour or less than a quarter of the window is left', () => {
    const s = slaOf(makeTicket({ created_at: hoursFromNow(-23), due_at: hoursFromNow(0.5) }));
    expect(s.exec).toMatchObject({ state: 'run', cls: 'warn', text: '30m left' });
  });

  it('overdue', () => {
    const s = slaOf(makeTicket({ due_at: hoursFromNow(-3) }));
    expect(s.exec).toMatchObject({ state: 'over', cls: 'bad', text: 'Overdue by 3h' });
  });

  it('response is counted as on time or late', () => {
    const base = { status: 'assigned' as Status, reaction_due_at: hoursFromNow(-1) };
    expect(slaOf(makeTicket({ ...base, reacted_at: hoursFromNow(-2) })).reaction).toMatchObject({
      state: 'met',
      text: 'On time',
    });
    expect(slaOf(makeTicket({ ...base, reacted_at: hoursFromNow(-0.5) })).reaction).toMatchObject({
      state: 'missed',
      text: '30m late',
    });
  });

  it('response falls back to assigned_at when reacted_at is empty', () => {
    const t = makeTicket({
      status: 'in_progress',
      reaction_due_at: hoursFromNow(1),
      assigned_at: hoursFromNow(-1),
    });
    expect(slaOf(t).reaction.state).toBe('met');
  });

  it('a new ticket has no response even with reacted_at', () => {
    const t = makeTicket({ status: 'new', reacted_at: hoursFromNow(-1) });
    expect(slaOf(t).reaction.state).toBe('run');
  });

  it('resolution of a completed ticket is checked against completed_at', () => {
    const done = makeTicket({
      status: 'done',
      due_at: hoursFromNow(-1),
      completed_at: hoursFromNow(-2),
    });
    expect(slaOf(done).exec.state).toBe('met');
    const late = makeTicket({
      status: 'closed',
      due_at: hoursFromNow(-2),
      completed_at: hoursFromNow(-1),
    });
    expect(slaOf(late).exec).toMatchObject({ state: 'missed', text: '1h late' });
  });

  it('a canceled ticket has no running deadline', () => {
    const s = slaOf(makeTicket({ status: 'cancelled' }));
    expect(s.exec.state).toBe('off');
    expect(s.reaction.state).toBe('off');
  });

  it('the window starts at the latest reopening', () => {
    const t = makeTicket({
      status: 'reopened',
      created_at: hoursFromNow(-100),
      due_at: hoursFromNow(1),
      history: [
        {
          id: 1,
          at: hoursFromNow(-3),
          actor: null,
          action: 'status_changed',
          field: null,
          fieldCode: null,
          old: 'done',
          new: 'reopened',
          comment: null,
          internal: false,
          raw: true,
        },
      ],
    });
    // 4h window, 1h left = 25% → not under a quarter, ok tone
    expect(slaOf(t).exec.cls).toBe('ok');
  });
});

describe('isOverdue / isReactOverdue', () => {
  it('only active tickets have a deadline', () => {
    expect(isOverdue(makeTicket({ status: 'in_progress', due_at: hoursFromNow(-1) }))).toBe(true);
    expect(isOverdue(makeTicket({ status: 'closed', due_at: hoursFromNow(-1) }))).toBe(false);
    expect(isOverdue(makeTicket({ status: 'new', due_at: hoursFromNow(1) }))).toBe(false);
    expect(isOverdue(makeTicket({ status: 'new', due_at: null }))).toBe(false);
  });

  it('response is overdue only while awaiting assignment', () => {
    expect(isReactOverdue(makeTicket({ status: 'new', reaction_due_at: hoursFromNow(-1) }))).toBe(
      true,
    );
    expect(
      isReactOverdue(makeTicket({ status: 'assigned', reaction_due_at: hoursFromNow(-1) })),
    ).toBe(false);
  });
});

describe('dueLine', () => {
  it('awaiting assignment shows the response', () => {
    expect(dueLine(makeTicket({ status: 'new' }))).toMatchObject({ k: 'Response', state: 'run' });
  });

  it('shows the resolution when there is no response deadline', () => {
    const t = makeTicket({ status: 'new', reaction_due_at: null });
    expect(dueLine(t)).toMatchObject({ k: 'Resolution', state: 'run' });
  });

  it('active tickets show the resolution', () => {
    expect(dueLine(makeTicket({ status: 'in_progress' }))).toMatchObject({
      k: 'Resolution',
      cls: 'ok',
    });
    expect(dueLine(makeTicket({ status: 'assigned', due_at: hoursFromNow(-1) }))).toMatchObject({
      k: 'Resolution',
      cls: 'bad',
    });
  });

  it('final statuses', () => {
    expect(dueLine(makeTicket({ status: 'done' }))).toEqual({
      cls: 'calm',
      text: 'Awaiting rating',
      k: '',
    });
    expect(dueLine(makeTicket({ status: 'cancelled' }))).toEqual({
      cls: 'calm',
      text: 'Canceled',
      k: '',
    });
    expect(dueLine(makeTicket({ status: 'closed', completed_at: null }))).toEqual({
      cls: 'calm',
      text: 'Closed',
      k: '',
    });
  });

  it('closed ticket: on time and late', () => {
    const onTime = makeTicket({
      status: 'closed',
      due_at: hoursFromNow(-1),
      completed_at: hoursFromNow(-2),
    });
    expect(dueLine(onTime)).toEqual({ cls: 'calm', text: 'Closed on time', k: '' });
    const late = makeTicket({
      status: 'closed',
      due_at: hoursFromNow(-2),
      completed_at: hoursFromNow(-1),
    });
    expect(dueLine(late)).toEqual({ cls: 'bad', text: 'Closed late', k: '' });
  });
});
