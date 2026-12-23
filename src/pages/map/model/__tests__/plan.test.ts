import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow, makeTicket } from '@/entities/ticket/testing';
import type { Location } from '@/entities/ticket';
import type { Me } from '@/shared/auth';
import { countInBuilding, floorsOf, locLabel, parseMapQuery, planTickets, roomInfo } from '../plan';

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

const loc = (id: number, building: 'A' | 'B', floor: number): Location => ({
  id,
  building,
  floor,
  zone: 'cluster',
  name: `Room ${id}`,
  active: true,
});
const [L1, L2, L3, L4] = [loc(1, 'A', 1), loc(2, 'A', 2), loc(3, 'A', 2), loc(4, 'B', 1)] as const;
const LOCS = [L1, L2, L3, L4];

const me = (roles: Me['roles'], id = 5): Me =>
  ({ id, name: 'Me', email: 'me@example.com', phone: '', roles, status: 'active' }) as Me;

const query = (s: string) => parseMapQuery(new URLSearchParams(s), LOCS);

describe('map URL', () => {
  it('building A with no room by default', () => {
    expect(query('')).toEqual({ building: 'A', room: null });
  });

  it('reads the building and an existing room', () => {
    expect(query('b=B&room=4')).toEqual({ building: 'B', room: 4 });
  });

  it('takes the room’s building when none is given', () => {
    expect(query('room=4')).toEqual({ building: 'B', room: 4 });
  });

  it('junk in the URL is ignored', () => {
    expect(query('b=Z&room=abc')).toEqual({ building: 'A', room: null });
    expect(query('room=99')).toEqual({ building: 'A', room: null });
  });
});

describe('tickets on the floor plan', () => {
  it('the administrator sees active and awaiting-acceptance tickets, but not closed ones', () => {
    const list = [
      makeTicket({ id: 1, status: 'new' }),
      makeTicket({ id: 2, status: 'done' }),
      makeTicket({ id: 3, status: 'closed' }),
      makeTicket({ id: 4, status: 'cancelled' }),
    ];
    expect(planTickets(list, me(['admin'])).map(t => t.id)).toEqual([1, 2]);
  });

  it('a technician sees only their own tickets', () => {
    const list = [makeTicket({ id: 1, assignee: 5 }), makeTicket({ id: 2, assignee: 6 })];
    expect(planTickets(list, me(['executor'])).map(t => t.id)).toEqual([1]);
  });
});

describe('rooms and floors', () => {
  it('room tone: empty, has tickets, has overdue ones', () => {
    const ok = makeTicket({ location: 1 });
    const late = makeTicket({ id: 2, location: 2, due_at: hoursFromNow(-1) });
    expect(roomInfo(L1, [ok, late]).tone).toBe('has');
    expect(roomInfo(L2, [ok, late]).tone).toBe('bad');
    expect(roomInfo(L3, [ok, late])).toMatchObject({ tone: '', tickets: [] });
  });

  it('an overdue response also gives the alert tone', () => {
    const t = makeTicket({ location: 1, reaction_due_at: hoursFromNow(-1) });
    expect(roomInfo(L1, [t]).tone).toBe('bad');
  });

  it('floors go top to bottom, rooms within a floor keep their order', () => {
    const floors = floorsOf(LOCS, [], 'A');
    expect(floors.map(f => f.floor)).toEqual([2, 1]);
    expect(floors[0]?.rooms.map(r => r.location.id)).toEqual([2, 3]);
  });

  it('building counter and room label', () => {
    const list = [makeTicket({ location: 1 }), makeTicket({ id: 2, location: 4 })];
    expect(countInBuilding(LOCS, list, 'A')).toBe(1);
    expect(locLabel(L2)).toBe('Building A, Floor 2');
  });
});
