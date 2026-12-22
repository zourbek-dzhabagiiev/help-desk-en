import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Status } from '@/shared/config/statuses';
import { dueLine, isOverdue, isReactOverdue, slaOf } from '../sla';
import { hoursFromNow, makeTicket, NOW } from '../../testing/factories';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('slaOf', () => {
  it('без сроков обе части выключены', () => {
    const s = slaOf(makeTicket({ reaction_due_at: null, due_at: null }));
    expect(s.reaction).toEqual({ state: 'off', text: '—' });
    expect(s.exec).toEqual({ state: 'off', text: '—' });
  });

  it('идущий срок: «Осталось …» и тон ok', () => {
    const s = slaOf(makeTicket({ created_at: hoursFromNow(-2), due_at: hoursFromNow(22) }));
    expect(s.exec).toMatchObject({ state: 'run', cls: 'ok', text: 'Осталось 22 ч' });
  });

  it('предупреждение, когда остался час или меньше четверти окна', () => {
    const s = slaOf(makeTicket({ created_at: hoursFromNow(-23), due_at: hoursFromNow(0.5) }));
    expect(s.exec).toMatchObject({ state: 'run', cls: 'warn', text: 'Осталось 30 мин' });
  });

  it('просрочка', () => {
    const s = slaOf(makeTicket({ due_at: hoursFromNow(-3) }));
    expect(s.exec).toMatchObject({ state: 'over', cls: 'bad', text: 'Просрочено на 3 ч' });
  });

  it('реакция засчитана вовремя и с опозданием', () => {
    const base = { status: 'assigned' as Status, reaction_due_at: hoursFromNow(-1) };
    expect(slaOf(makeTicket({ ...base, reacted_at: hoursFromNow(-2) })).reaction).toMatchObject({
      state: 'met',
      text: 'Вовремя',
    });
    expect(slaOf(makeTicket({ ...base, reacted_at: hoursFromNow(-0.5) })).reaction).toMatchObject({
      state: 'missed',
      text: 'С опозданием на 30 мин',
    });
  });

  it('реакция берёт assigned_at, если reacted_at пуст', () => {
    const t = makeTicket({
      status: 'in_progress',
      reaction_due_at: hoursFromNow(1),
      assigned_at: hoursFromNow(-1),
    });
    expect(slaOf(t).reaction.state).toBe('met');
  });

  it('у новой заявки реакция не считается выполненной даже при reacted_at', () => {
    const t = makeTicket({ status: 'new', reacted_at: hoursFromNow(-1) });
    expect(slaOf(t).reaction.state).toBe('run');
  });

  it('выполнение у завершённой заявки сверяется с completed_at', () => {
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
    expect(slaOf(late).exec).toMatchObject({ state: 'missed', text: 'С опозданием на 1 ч' });
  });

  it('у отменённой заявки срок не идёт', () => {
    const s = slaOf(makeTicket({ status: 'cancelled' }));
    expect(s.exec.state).toBe('off');
    expect(s.reaction.state).toBe('off');
  });

  it('окно отсчитывается от последнего переоткрытия', () => {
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
    // окно 4 ч, остался 1 ч = 25 % → не меньше четверти, тон ok
    expect(slaOf(t).exec.cls).toBe('ok');
  });
});

describe('isOverdue / isReactOverdue', () => {
  it('срок только у активных заявок', () => {
    expect(isOverdue(makeTicket({ status: 'in_progress', due_at: hoursFromNow(-1) }))).toBe(true);
    expect(isOverdue(makeTicket({ status: 'closed', due_at: hoursFromNow(-1) }))).toBe(false);
    expect(isOverdue(makeTicket({ status: 'new', due_at: hoursFromNow(1) }))).toBe(false);
    expect(isOverdue(makeTicket({ status: 'new', due_at: null }))).toBe(false);
  });

  it('просрочка реакции только пока ждём назначения', () => {
    expect(isReactOverdue(makeTicket({ status: 'new', reaction_due_at: hoursFromNow(-1) }))).toBe(
      true,
    );
    expect(
      isReactOverdue(makeTicket({ status: 'assigned', reaction_due_at: hoursFromNow(-1) })),
    ).toBe(false);
  });
});

describe('dueLine', () => {
  it('ожидание назначения показывает реакцию', () => {
    expect(dueLine(makeTicket({ status: 'new' }))).toMatchObject({ k: 'Реакция', state: 'run' });
  });

  it('без срока реакции показывает выполнение', () => {
    const t = makeTicket({ status: 'new', reaction_due_at: null });
    expect(dueLine(t)).toMatchObject({ k: 'Выполнение', state: 'run' });
  });

  it('активные заявки показывают выполнение', () => {
    expect(dueLine(makeTicket({ status: 'in_progress' }))).toMatchObject({
      k: 'Выполнение',
      cls: 'ok',
    });
    expect(dueLine(makeTicket({ status: 'assigned', due_at: hoursFromNow(-1) }))).toMatchObject({
      k: 'Выполнение',
      cls: 'bad',
    });
  });

  it('итоговые статусы', () => {
    expect(dueLine(makeTicket({ status: 'done' }))).toEqual({
      cls: 'calm',
      text: 'Ждёт оценки',
      k: '',
    });
    expect(dueLine(makeTicket({ status: 'cancelled' }))).toEqual({
      cls: 'calm',
      text: 'Отменена',
      k: '',
    });
    expect(dueLine(makeTicket({ status: 'closed', completed_at: null }))).toEqual({
      cls: 'calm',
      text: 'Закрыта',
      k: '',
    });
  });

  it('закрытая заявка: вовремя и с опозданием', () => {
    const onTime = makeTicket({
      status: 'closed',
      due_at: hoursFromNow(-1),
      completed_at: hoursFromNow(-2),
    });
    expect(dueLine(onTime)).toEqual({ cls: 'calm', text: 'Закрыта вовремя', k: '' });
    const late = makeTicket({
      status: 'closed',
      due_at: hoursFromNow(-2),
      completed_at: hoursFromNow(-1),
    });
    expect(dueLine(late)).toEqual({ cls: 'bad', text: 'Закрыта с опозданием', k: '' });
  });
});
