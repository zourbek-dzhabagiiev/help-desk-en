import { describe, expect, it } from 'vitest';
import type { Ticket } from '@/domain/types';
import {
  collectUserRefs,
  historyEvents,
  mapTicketDetail,
  mapTicketList,
  refUserId,
} from '../queries/ticket-data';
import { makeDetailDto, makeEventDto, makeListDto } from './dto-factories';

const loadedCard = (): Ticket =>
  mapTicketDetail(makeDetailDto(), [makeEventDto()], undefined, refUserId);

describe('mapTicketList', () => {
  it('не затирает подробные поля загруженной карточки', () => {
    const card = loadedCard();
    const [t] = mapTicketList(
      [makeListDto({ status: 'assigned' })],
      new Map([[1, card]]),
      refUserId,
    );
    expect(t?.status).toBe('assigned');
    expect(t?.detail).toBe(true);
    expect(t?.description).toBe('Подробное описание');
    expect(t?.comments).toHaveLength(1);
    expect(t?.history).toHaveLength(1);
  });

  it('новая заявка без карточки остаётся «лёгкой»', () => {
    const [t] = mapTicketList([makeListDto()], new Map(), refUserId);
    expect(t?.detail).toBe(false);
    expect(t?.comments).toEqual([]);
  });

  it('сохраняет порядок ответа сервера', () => {
    const list = [makeListDto({ id: 3 }), makeListDto({ id: 1 }), makeListDto({ id: 2 })];
    expect(mapTicketList(list, new Map(), refUserId).map(t => t.id)).toEqual([3, 1, 2]);
  });
});

describe('mapTicketDetail', () => {
  it('переводит журнал: названия статусов в коды', () => {
    const t = loadedCard();
    expect(t.history[0]?.old).toBe('new');
    expect(t.history[0]?.new).toBe('in_progress');
  });

  it('обновляет карточку поверх прежней', () => {
    const prev = loadedCard();
    const t = mapTicketDetail(makeDetailDto({ description: 'Новое' }), [], prev, refUserId);
    expect(t.description).toBe('Новое');
    expect(t.history).toEqual([]);
  });
});

describe('refUserId', () => {
  it('id заявителя-службы строится по имени', () => {
    expect(refUserId({ full_name: 'Администрация' })).toBe('role:Администрация');
    expect(refUserId({ id: 4 })).toBe(4);
    expect(refUserId(null)).toBeNull();
  });
});

describe('collectUserRefs', () => {
  it('собирает заявителя, авторов комментариев и актёров журнала', () => {
    const refs = collectUserRefs(makeDetailDto(), [makeEventDto({ actor: { id: 12 } })]);
    expect(refs.map(r => r.id)).toEqual([10, 12, 11]);
  });

  it('пропускает пустые ссылки', () => {
    expect(collectUserRefs(makeListDto({ applicant: null }))).toEqual([]);
  });
});

describe('historyEvents', () => {
  it('принимает массив и страницу списка', () => {
    const e = makeEventDto();
    expect(historyEvents([e])).toEqual([e]);
    expect(historyEvents({ results: [e] })).toEqual([e]);
    expect(historyEvents(null)).toEqual([]);
  });
});
