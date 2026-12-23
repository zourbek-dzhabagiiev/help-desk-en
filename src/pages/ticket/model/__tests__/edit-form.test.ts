import { describe, expect, it } from 'vitest';
import { makeTicket } from '@/entities/ticket/testing';
import { editFormOf, editPatch, editProblem } from '../edit-form';

const ticket = makeTicket({
  title: 'Leaking tap',
  description: 'In the restroom',
  category: 5,
  location: 2,
  location_detail: 'by the window',
});

describe('edit form validation', () => {
  it('a short subject and an empty description don’t pass', () => {
    const form = editFormOf(ticket);
    expect(editProblem({ ...form, title: ' tap ' })).toMatch(/at least 5/);
    expect(editProblem({ ...form, description: '  ' })).toMatch(/Description/);
    expect(editProblem(form)).toBe('');
  });
});

describe('change set', () => {
  it('is empty without edits', () => {
    expect(editPatch(ticket, editFormOf(ticket), true)).toEqual({});
  });

  it('has only changed fields, with text trimmed', () => {
    const form = { ...editFormOf(ticket), title: '  Leaking faucet  ', location: 3 };
    expect(editPatch(ticket, form, true)).toEqual({ title: 'Leaking faucet', location: 3 });
  });

  it('“Other” is sent to the server as null', () => {
    const form = { ...editFormOf(ticket), category: -1 };
    expect(editPatch(ticket, form, true)).toEqual({ category: null });
  });

  it('a ticket without a category is not changed if the category stays “Other”', () => {
    const t = makeTicket({ category: -1 });
    expect(editPatch(t, editFormOf(t), true)).toEqual({});
  });

  it('urgency is changed only by those allowed to', () => {
    const form = { ...editFormOf(ticket), priority: 'high' as const };
    expect(editPatch(ticket, form, true)).toEqual({ priority: 'high' });
    expect(editPatch(ticket, form, false)).toEqual({});
  });
});
