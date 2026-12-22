import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow, makeMe, makeTicket } from '@/entities/ticket/testing/factories';
import type { TicketAction } from '@/entities/ticket/model/actions';
import type { ActionKey } from '@/shared/config/tickets';
import { slaOf } from '@/entities/ticket/model/sla';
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

describe('этапы заявки', () => {
  it('пройденные, текущий и будущие; время только у достигнутых', () => {
    const t = makeTicket({ status: 'in_progress', assigned_at: 'A', started_at: 'S' });
    const steps = stepsView(t);
    expect(steps.map(s => s.state)).toEqual(['past', 'past', 'cur', 'next', 'next']);
    expect(steps.map(s => s.at)).toEqual([t.created_at, 'A', 'S', null, null]);
  });
  it('переоткрытая заявка стоит на «Назначена»', () => {
    const steps = stepsView(makeTicket({ status: 'reopened' }));
    expect(steps.find(s => s.state === 'cur')?.status).toBe('assigned');
  });
  it('отменённая заявка не стоит ни на одном этапе', () => {
    const steps = stepsView(makeTicket({ status: 'cancelled' }));
    expect(steps.every(s => s.state === 'next')).toBe(true);
  });
  it('закрытая показывает время закрытия', () => {
    const steps = stepsView(makeTicket({ status: 'closed', closed_at: 'C' }));
    expect(steps.at(-1)).toMatchObject({ state: 'cur', at: 'C' });
  });
});

describe('блоки сроков', () => {
  const sla = () => slaOf(makeTicket({ status: 'new' }));
  it('заявителю не показываются', () => {
    expect(slaBoxes(sla(), makeMe(['employee']))).toEqual([]);
  });
  it('исполнителю — только выполнение', () => {
    expect(slaBoxes(sla(), makeMe(['executor'])).map(b => b.label)).toEqual(['Выполнение']);
  });
  it('администратору — реакция и выполнение', () => {
    expect(slaBoxes(sla(), makeMe(['admin'])).map(b => b.label)).toEqual(['Реакция', 'Выполнение']);
  });
  it('без срока блок скрыт', () => {
    const none = slaOf(makeTicket({ reaction_due_at: null, due_at: null }));
    expect(slaBoxes(none, makeMe(['admin']))).toEqual([]);
  });
  it('просрочка любого срока подсвечивает панель', () => {
    expect(isSlaBreached(sla())).toBe(false);
    const late = slaOf(makeTicket({ status: 'in_progress', due_at: hoursFromNow(-1) }));
    expect(isSlaBreached(late)).toBe(true);
  });
});

describe('следующий шаг', () => {
  it('заголовок: шаг для активной и выполненной, итог для остальных', () => {
    expect(nextStepHeading({ status: 'new' })).toBe('Следующий шаг');
    expect(nextStepHeading({ status: 'done' })).toBe('Следующий шаг');
    expect(nextStepHeading({ status: 'closed' })).toBe('Итог');
    expect(nextStepHeading({ status: 'cancelled' })).toBe('Итог');
  });
  it('подпись: чей ход или причина отмены', () => {
    expect(nextStepNote({ what: 'x', who: 'Иван', mine: true }, '')).toBe('Ваш ход');
    expect(nextStepNote({ what: 'x', who: 'Иван', mine: false }, '')).toBe('Отвечает: Иван');
    expect(nextStepNote({ what: 'x', who: '', mine: false }, 'Дубль')).toBe('Причина: Дубль');
    expect(nextStepNote({ what: 'x', who: '', mine: false }, '')).toBeNull();
  });
});

describe('действия в шапке', () => {
  const act = (key: ActionKey, primary = false): TicketAction => ({
    key,
    label: key,
    icon: 'check',
    primary,
  });
  it('не больше двух главных, остальные — в «Ещё»', () => {
    const list = [act('assign', true), act('start', true), act('edit', true), act('link')];
    const { primary, rest } = splitActions(list);
    expect(primary.map(a => a.key)).toEqual(['assign', 'start']);
    expect(rest.map(a => a.key)).toEqual(['edit', 'link']);
  });
});

describe('панель статуса исполнителя', () => {
  const t = makeTicket({ assignee: 7 });
  it('только исполнителю своей заявки', () => {
    expect(showsExecPanel(t, makeMe(['executor'], 7))).toBe(true);
    expect(showsExecPanel(t, makeMe(['executor'], 8))).toBe(false);
    expect(showsExecPanel(t, makeMe(['admin'], 7))).toBe(false);
  });
});
