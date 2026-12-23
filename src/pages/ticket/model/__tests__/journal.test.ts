import { describe, expect, it } from 'vitest';
import type { HistoryEvent } from '@/entities/ticket';
import { journalEntries } from '../journal';

let seq = 0;
const ev = (over: Partial<HistoryEvent>): HistoryEvent => ({
  id: ++seq,
  at: '2026-12-18T09:00:00.000Z',
  actor: 5,
  action: 'created',
  field: null,
  fieldCode: null,
  old: null,
  new: null,
  comment: null,
  internal: false,
  raw: true,
  ...over,
});

const name = () => 'Anna';
const one = (over: Partial<HistoryEvent>, staff = true) =>
  journalEntries([ev(over)], staff, name)[0];

describe('history', () => {
  it('new events go on top', () => {
    const list = journalEntries([ev({ id: 1 }), ev({ id: 2 })], true, name);
    expect(list.map(e => e.id)).toEqual([2, 1]);
  });
  it('internal events are hidden from the requester', () => {
    const list = [ev({ internal: true }), ev({})];
    expect(journalEntries(list, false, name)).toHaveLength(1);
    expect(journalEntries(list, true, name)).toHaveLength(2);
  });
  it('a status change shows the labels, the old one struck through', () => {
    const e = one({ action: 'status_changed', old: 'new', new: 'assigned' });
    expect(e?.change).toEqual([
      { kind: 'old', text: 'New' },
      { kind: 'text', text: ' → ' },
      { kind: 'new', text: 'Assigned' },
    ]);
  });
  it('the first status has no arrow', () => {
    expect(one({ action: 'status_changed', new: 'new' })?.change).toEqual([
      { kind: 'new', text: 'New' },
    ]);
  });
  it('a technician is assigned or removed', () => {
    expect(one({ action: 'assignee_changed', new: 'Peter' })).toMatchObject({
      text: 'assigned a technician',
      change: [{ kind: 'new', text: 'Peter' }],
    });
    expect(one({ action: 'assignee_changed', old: 'Peter' })).toMatchObject({
      text: 'removed the technician',
      change: [{ kind: 'old', text: 'Peter' }],
    });
  });
  it('deadline: which one was recalculated', () => {
    expect(one({ action: 'deadline_changed', fieldCode: 'due_at' })?.text).toContain('resolution');
    expect(one({ action: 'deadline_changed', fieldCode: 'reaction_due_at' })?.text).toContain(
      'response',
    );
  });
  it('a missed deadline: no author, text by field', () => {
    const e = one({ action: 'sla_breached', actor: null, fieldCode: 'reaction_due_at' });
    expect(e).toMatchObject({ actor: null, text: 'Response deadline missed' });
    expect(one({ action: 'sla_breached', actor: null })?.text).toBe('Resolution deadline missed');
  });
  it('a field change shows a dash for an empty value', () => {
    const e = one({ action: 'field_changed', field: 'Description', old: '', new: 'New text' });
    expect(e?.text).toBe('changed the “Description” field');
    expect(e?.change[0]).toEqual({ kind: 'old', text: '—' });
  });
  it('the event comment is kept, an internal comment is named so', () => {
    const e = one({ action: 'comment_added', internal: true, comment: 'Hello' });
    expect(e).toMatchObject({ text: 'left an internal comment', comment: 'Hello' });
  });
  it('a link shows the ticket number', () => {
    expect(one({ action: 'link_added', new: 'T-7' })?.change).toEqual([
      { kind: 'num', text: 'T-7' },
    ]);
  });
});
