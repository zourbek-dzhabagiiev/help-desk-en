import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import { createTicketBody } from '@/entities/ticket';
import { buildNewTicket, isReady } from '../build';
import { submitFailure } from '../server-errors';
import { stepsFor } from '../steps';
import { slaSummary } from '../urgency';
import { draftOf } from './fixtures';

describe('building the ticket', () => {
  const ready = {
    ...draftOf({ title: ' Leaking tap ', desc: ' For a while ', detail: ' by the window ' }),
    cat: 11,
    loc: 3,
  };

  it('readiness requires a category and a room', () => {
    expect(isReady(ready)).toBe(true);
    expect(isReady(draftOf({ cat: 11 }))).toBe(false);
    expect(isReady(draftOf({ loc: 3 }))).toBe(false);
  });

  it('texts are trimmed, an empty subject is taken from the category', () => {
    expect(buildNewTicket(ready, 'Plumbing')).toEqual({
      title: 'Leaking tap',
      description: 'For a while',
      category: 11,
      location: 3,
      location_detail: 'by the window',
    });
    expect(buildNewTicket({ ...ready, title: '' }, 'Plumbing').title).toBe('Plumbing');
  });

  it('“Other” is sent to the server as null', () => {
    const body = createTicketBody(buildNewTicket({ ...ready, cat: -1 }, 'Other'));
    expect(body.category).toBeNull();
  });
});

describe('steps', () => {
  it('urgency is a fourth step for the administrator only', () => {
    expect(stepsFor(false).map(s => s.id)).toEqual(['category', 'place', 'description']);
    expect(stepsFor(true).map(s => s.id)).toEqual(['category', 'place', 'description', 'urgency']);
  });
});

describe('deadlines', () => {
  it('pluralizes hours: “within 4 hours”', () => {
    expect(slaSummary('normal')).toEqual({ react: '4 hours', done: '24 hours' });
    expect(slaSummary('critical')).toEqual({ react: '1 hour', done: '4 hours' });
    expect(slaSummary('low')).toEqual({ react: '8 hours', done: '72 hours' });
  });
});

describe('submission errors', () => {
  it('server field errors are spread across the form fields', () => {
    const e = new ApiError(400, {
      errors: { location_detail: ['Too long'], title: ['Empty'] },
    });
    expect(submitFailure(e)).toEqual({
      fields: { detail: 'Too long', title: 'Empty' },
      message: '',
    });
  });

  it('other errors go to the general message', () => {
    expect(submitFailure(new ApiError(500)).message).toMatch(/server/i);
    expect(submitFailure(new Error('x')).message).toMatch(/Couldn’t submit/);
  });
});
