import { describe, expect, it } from 'vitest';
import type { Ticket } from '../../model/ticket';
import {
  collectUserRefs,
  historyEvents,
  mapTicketDetail,
  mapTicketList,
  refUserId,
} from '../ticket-data';
import { makeDetailDto, makeEventDto, makeListDto } from './dto-factories';

const loadedCard = (): Ticket =>
  mapTicketDetail(makeDetailDto(), [makeEventDto()], undefined, refUserId);

describe('mapTicketList', () => {
  it('keeps the detail fields of a loaded card', () => {
    const card = loadedCard();
    const [t] = mapTicketList(
      [makeListDto({ status: 'assigned' })],
      new Map([[1, card]]),
      refUserId,
    );
    expect(t?.status).toBe('assigned');
    expect(t?.detail).toBe(true);
    expect(t?.description).toBe('Detailed description');
    expect(t?.comments).toHaveLength(1);
    expect(t?.history).toHaveLength(1);
  });

  it('a new ticket without a card stays lightweight', () => {
    const [t] = mapTicketList([makeListDto()], new Map(), refUserId);
    expect(t?.detail).toBe(false);
    expect(t?.comments).toEqual([]);
  });

  it('keeps the server’s order', () => {
    const list = [makeListDto({ id: 3 }), makeListDto({ id: 1 }), makeListDto({ id: 2 })];
    expect(mapTicketList(list, new Map(), refUserId).map(t => t.id)).toEqual([3, 1, 2]);
  });
});

describe('mapTicketDetail', () => {
  it('maps status names in history to codes', () => {
    const t = loadedCard();
    expect(t.history[0]?.old).toBe('new');
    expect(t.history[0]?.new).toBe('in_progress');
  });

  it('updates a card on top of the previous one', () => {
    const prev = loadedCard();
    const t = mapTicketDetail(makeDetailDto({ description: 'Updated' }), [], prev, refUserId);
    expect(t.description).toBe('Updated');
    expect(t.history).toEqual([]);
  });
});

describe('refUserId', () => {
  it('a staff id is built from the name', () => {
    expect(refUserId({ full_name: 'Campus services' })).toBe('role:Campus services');
    expect(refUserId({ id: 4 })).toBe(4);
    expect(refUserId(null)).toBeNull();
  });
});

describe('collectUserRefs', () => {
  it('collects the requester, comment authors and history actors', () => {
    const refs = collectUserRefs(makeDetailDto(), [makeEventDto({ actor: { id: 12 } })]);
    expect(refs.map(r => r.id)).toEqual([10, 12, 11]);
  });

  it('skips empty references', () => {
    expect(collectUserRefs(makeListDto({ applicant: null }))).toEqual([]);
  });
});

describe('historyEvents', () => {
  it('accepts an array and a list page', () => {
    const e = makeEventDto();
    expect(historyEvents([e])).toEqual([e]);
    expect(historyEvents({ results: [e] })).toEqual([e]);
    expect(historyEvents(null)).toEqual([]);
  });
});
