import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import { createTicketBody } from '@/entities/ticket/api/bodies';
import { buildNewTicket, isReady } from '../build';
import { submitFailure } from '../server-errors';
import { stepsFor } from '../steps';
import { slaSummary } from '../urgency';
import { draftOf } from './fixtures';

describe('сборка заявки', () => {
  const ready = {
    ...draftOf({ title: ' Течёт кран ', desc: ' Давно ', detail: ' у окна ' }),
    cat: 11,
    loc: 3,
  };

  it('готовность требует категорию и помещение', () => {
    expect(isReady(ready)).toBe(true);
    expect(isReady(draftOf({ cat: 11 }))).toBe(false);
    expect(isReady(draftOf({ loc: 3 }))).toBe(false);
  });

  it('тексты обрезаются, пустая тема берётся из категории', () => {
    expect(buildNewTicket(ready, 'Сантехника')).toEqual({
      title: 'Течёт кран',
      description: 'Давно',
      category: 11,
      location: 3,
      location_detail: 'у окна',
    });
    expect(buildNewTicket({ ...ready, title: '' }, 'Сантехника').title).toBe('Сантехника');
  });

  it('«Другое» уходит на сервер как null', () => {
    const body = createTicketBody(buildNewTicket({ ...ready, cat: -1 }, 'Другое'));
    expect(body.category).toBeNull();
  });
});

describe('шаги', () => {
  it('срочность — только четвёртый шаг администратора', () => {
    expect(stepsFor(false).map(s => s.id)).toEqual(['category', 'place', 'description']);
    expect(stepsFor(true).map(s => s.id)).toEqual(['category', 'place', 'description', 'urgency']);
  });
});

describe('сроки', () => {
  it('склоняет часы: «в течение 4 часов», «за 24 часа»', () => {
    expect(slaSummary('normal')).toEqual({ react: '4 часов', done: '24 часа' });
    expect(slaSummary('critical')).toEqual({ react: '1 часа', done: '4 часа' });
    expect(slaSummary('low')).toEqual({ react: '8 часов', done: '72 часа' });
  });
});

describe('ошибки отправки', () => {
  it('ошибки полей сервера раскладываются по полям формы', () => {
    const e = new ApiError(400, {
      errors: { location_detail: ['Слишком длинно'], title: ['Пусто'] },
    });
    expect(submitFailure(e)).toEqual({
      fields: { detail: 'Слишком длинно', title: 'Пусто' },
      message: '',
    });
  });

  it('прочие ошибки уходят в общее сообщение', () => {
    expect(submitFailure(new ApiError(500)).message).toMatch(/Сервер/);
    expect(submitFailure(new Error('x')).message).toMatch(/Не удалось отправить/);
  });
});
