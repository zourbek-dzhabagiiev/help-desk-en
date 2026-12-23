import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow, makeMe, makeTicket } from '@/entities/ticket/testing';
import { type TicketAction, slaOf } from '@/entities/ticket';
import type { ActionKey } from '@/shared/config';
import {
  isSlaBreached,
  nextStepHeading,
  nextStepNote,
  showsExecPanel,
  slaBoxes,
  splitActions,
  stepsView,
} from '../ticket-view';

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

describe('ticket stages', () => {
  it('past, current and future ones; only reached ones have a time', () => {
    const t = makeTicket({ status: 'in_progress', assigned_at: 'A', started_at: 'S' });
    const steps = stepsView(t);
    expect(steps.map(s => s.state)).toEqual(['past', 'past', 'cur', 'next', 'next']);
    expect(steps.map(s => s.at)).toEqual([t.created_at, 'A', 'S', null, null]);
  });
  it('a reopened ticket sits on “Assigned”', () => {
    const steps = stepsView(makeTicket({ status: 'reopened' }));
    expect(steps.find(s => s.state === 'cur')?.status).toBe('assigned');
  });
  it('a canceled ticket sits on no stage', () => {
    const steps = stepsView(makeTicket({ status: 'cancelled' }));
    expect(steps.every(s => s.state === 'next')).toBe(true);
  });
  it('a closed one shows the closing time', () => {
    const steps = stepsView(makeTicket({ status: 'closed', closed_at: 'C' }));
    expect(steps.at(-1)).toMatchObject({ state: 'cur', at: 'C' });
  });
});

describe('deadline boxes', () => {
  const sla = () => slaOf(makeTicket({ status: 'new' }));
  it('are not shown to the requester', () => {
    expect(slaBoxes(sla(), makeMe(['employee']))).toEqual([]);
  });
  it('the technician sees resolution only', () => {
    expect(slaBoxes(sla(), makeMe(['executor'])).map(b => b.label)).toEqual(['Resolution']);
  });
  it('the administrator sees response and resolution', () => {
    expect(slaBoxes(sla(), makeMe(['admin'])).map(b => b.label)).toEqual([
      'Response',
      'Resolution',
    ]);
  });
  it('a box without a deadline is hidden', () => {
    const none = slaOf(makeTicket({ reaction_due_at: null, due_at: null }));
    expect(slaBoxes(none, makeMe(['admin']))).toEqual([]);
  });
  it('any overdue deadline highlights the panel', () => {
    expect(isSlaBreached(sla())).toBe(false);
    const late = slaOf(makeTicket({ status: 'in_progress', due_at: hoursFromNow(-1) }));
    expect(isSlaBreached(late)).toBe(true);
  });
});

describe('next step', () => {
  it('heading: next step for active and completed, outcome for the rest', () => {
    expect(nextStepHeading({ status: 'new' })).toBe('Next step');
    expect(nextStepHeading({ status: 'done' })).toBe('Next step');
    expect(nextStepHeading({ status: 'closed' })).toBe('Outcome');
    expect(nextStepHeading({ status: 'cancelled' })).toBe('Outcome');
  });
  it('note: whose turn or the cancellation reason', () => {
    expect(nextStepNote({ what: 'x', who: 'John', mine: true }, '')).toBe('Your turn');
    expect(nextStepNote({ what: 'x', who: 'John', mine: false }, '')).toBe('Waiting on: John');
    expect(nextStepNote({ what: 'x', who: '', mine: false }, 'Duplicate')).toBe(
      'Reason: Duplicate',
    );
    expect(nextStepNote({ what: 'x', who: '', mine: false }, '')).toBeNull();
  });
});

describe('header actions', () => {
  const act = (key: ActionKey, primary = false): TicketAction => ({
    key,
    label: key,
    icon: 'check',
    primary,
  });
  it('no more than two primary ones, the rest go to “More”', () => {
    const list = [act('assign', true), act('start', true), act('edit', true), act('link')];
    const { primary, rest } = splitActions(list);
    expect(primary.map(a => a.key)).toEqual(['assign', 'start']);
    expect(rest.map(a => a.key)).toEqual(['edit', 'link']);
  });
});

describe('technician status panel', () => {
  const t = makeTicket({ assignee: 7 });
  it('only for the technician of their own ticket', () => {
    expect(showsExecPanel(t, makeMe(['executor'], 7))).toBe(true);
    expect(showsExecPanel(t, makeMe(['executor'], 8))).toBe(false);
    expect(showsExecPanel(t, makeMe(['admin'], 7))).toBe(false);
  });
});
