import { describe, expect, it } from 'vitest';
import type { HistoryEvent } from '@/entities/ticket/model/ticket';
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

const name = () => 'Анна';
const one = (over: Partial<HistoryEvent>, staff = true) =>
  journalEntries([ev(over)], staff, name)[0];

describe('журнал', () => {
  it('новые события идут сверху', () => {
    const list = journalEntries([ev({ id: 1 }), ev({ id: 2 })], true, name);
    expect(list.map(e => e.id)).toEqual([2, 1]);
  });
  it('служебные события скрыты от заявителя', () => {
    const list = [ev({ internal: true }), ev({})];
    expect(journalEntries(list, false, name)).toHaveLength(1);
    expect(journalEntries(list, true, name)).toHaveLength(2);
  });
  it('смена статуса показывает названия, старое зачёркнуто', () => {
    const e = one({ action: 'status_changed', old: 'new', new: 'assigned' });
    expect(e?.change).toEqual([
      { kind: 'old', text: 'Новая' },
      { kind: 'text', text: ' → ' },
      { kind: 'new', text: 'Назначена' },
    ]);
  });
  it('первый статус без стрелки', () => {
    expect(one({ action: 'status_changed', new: 'new' })?.change).toEqual([
      { kind: 'new', text: 'Новая' },
    ]);
  });
  it('исполнитель назначен или снят', () => {
    expect(one({ action: 'assignee_changed', new: 'Пётр' })).toMatchObject({
      text: 'назначил(а) исполнителя',
      change: [{ kind: 'new', text: 'Пётр' }],
    });
    expect(one({ action: 'assignee_changed', old: 'Пётр' })).toMatchObject({
      text: 'снят исполнитель',
      change: [{ kind: 'old', text: 'Пётр' }],
    });
  });
  it('срок: какой именно пересчитан', () => {
    expect(one({ action: 'deadline_changed', fieldCode: 'due_at' })?.text).toContain('выполнения');
    expect(one({ action: 'deadline_changed', fieldCode: 'reaction_due_at' })?.text).toContain(
      'реакции',
    );
  });
  it('нарушение срока: без автора, текст по полю', () => {
    const e = one({ action: 'sla_breached', actor: null, fieldCode: 'reaction_due_at' });
    expect(e).toMatchObject({ actor: null, text: 'Срок реакции нарушен' });
    expect(one({ action: 'sla_breached', actor: null })?.text).toBe('Срок выполнения нарушен');
  });
  it('изменение поля подставляет прочерк вместо пустого значения', () => {
    const e = one({ action: 'field_changed', field: 'Описание', old: '', new: 'Новое' });
    expect(e?.text).toBe('изменил(а) поле «Описание»');
    expect(e?.change[0]).toEqual({ kind: 'old', text: '—' });
  });
  it('комментарий к событию сохраняется, служебный комментарий называется так', () => {
    const e = one({ action: 'comment_added', internal: true, comment: 'Привет' });
    expect(e).toMatchObject({ text: 'оставил(а) служебный комментарий', comment: 'Привет' });
  });
  it('связь показывает номер заявки', () => {
    expect(one({ action: 'link_added', new: 'T-7' })?.change).toEqual([
      { kind: 'num', text: 'T-7' },
    ]);
  });
});
