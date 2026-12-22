import { describe, expect, it } from 'vitest';
import { makeTicket } from '@/entities/ticket/testing/factories';
import { editFormOf, editPatch, editProblem } from '../edit-form';

const ticket = makeTicket({
  title: 'Течёт кран',
  description: 'В санузле',
  category: 5,
  location: 2,
  location_detail: 'у окна',
});

describe('проверка формы изменения', () => {
  it('короткая тема и пустое описание не проходят', () => {
    const form = editFormOf(ticket);
    expect(editProblem({ ...form, title: ' кран ' })).toMatch(/не короче 5/);
    expect(editProblem({ ...form, description: '  ' })).toMatch(/Описание/);
    expect(editProblem(form)).toBe('');
  });
});

describe('набор изменений', () => {
  it('без правок он пуст', () => {
    expect(editPatch(ticket, editFormOf(ticket), true)).toEqual({});
  });

  it('содержит только изменённые поля, текст обрезается по краям', () => {
    const form = { ...editFormOf(ticket), title: '  Течёт смеситель  ', location: 3 };
    expect(editPatch(ticket, form, true)).toEqual({ title: 'Течёт смеситель', location: 3 });
  });

  it('«Другое» уходит на сервер как null', () => {
    const form = { ...editFormOf(ticket), category: -1 };
    expect(editPatch(ticket, form, true)).toEqual({ category: null });
  });

  it('заявка без категории не считается изменённой, если категория осталась «Другое»', () => {
    const t = makeTicket({ category: -1 });
    expect(editPatch(t, editFormOf(t), true)).toEqual({});
  });

  it('срочность меняет только тот, кому можно', () => {
    const form = { ...editFormOf(ticket), priority: 'high' as const };
    expect(editPatch(ticket, form, true)).toEqual({ priority: 'high' });
    expect(editPatch(ticket, form, false)).toEqual({});
  });
});
