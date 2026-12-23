import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow, makeTicket } from '../../testing';
import { dueView } from '../due';

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

describe('deadline in the list', () => {
  it('overdue resolution is an alert', () => {
    const v = dueView(makeTicket({ status: 'in_progress', due_at: hoursFromNow(-2) }));
    expect(v).toMatchObject({ tone: 'bad', icon: 'circle-alert' });
    expect(v.text).toMatch(/^Resolution: overdue/);
  });
  it('a finished ticket has no deadline label', () => {
    const v = dueView(makeTicket({ status: 'done' }));
    expect(v).toEqual({ tone: 'calm', icon: 'check', text: 'Awaiting rating' });
  });
});
