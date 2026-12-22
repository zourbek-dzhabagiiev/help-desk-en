import { BUILDINGS, type Building } from '@/shared/config/campus';
import { isActive } from '@/shared/config/statuses';
import { canSee } from '@/entities/ticket/model/permissions';
import { isOverdue, isReactOverdue } from '@/entities/ticket/model/sla';
import type { Location, Ticket } from '@/entities/ticket/model/ticket';
import type { Me } from '@/shared/auth/user';

export type RoomTone = 'bad' | 'has' | '';

export interface RoomInfo {
  location: Location;
  tickets: Ticket[];
  tone: RoomTone;
}

export interface FloorInfo {
  floor: number;
  rooms: RoomInfo[];
}

export interface MapQuery {
  building: Building;
  room: number | null;
}

const isBuilding = (value: string | null): value is Building =>
  value !== null && Object.hasOwn(BUILDINGS, value);

/* Корпус и помещение живут в адресе: `#/map?b=B&room=7`. Без корпуса берём корпус помещения */
export function parseMapQuery(params: URLSearchParams, locations: readonly Location[]): MapQuery {
  const id = Number.parseInt(params.get('room') ?? '', 10);
  const room = Number.isFinite(id) ? (locations.find(l => l.id === id) ?? null) : null;
  const b = params.get('b');
  return { building: isBuilding(b) ? b : (room?.building ?? 'A'), room: room?.id ?? null };
}

/* На плане — заявки, которые ещё в работе или ждут подтверждения, и только те, что видны роли */
export const planTickets = (tickets: readonly Ticket[], me: Me): Ticket[] =>
  tickets.filter(t => canSee(t, me) && (isActive(t) || t.status === 'done'));

const hasOverdue = (tickets: readonly Ticket[]): boolean =>
  tickets.some(t => isOverdue(t) || isReactOverdue(t));

export function roomInfo(location: Location, tickets: readonly Ticket[]): RoomInfo {
  const own = tickets.filter(t => t.location === location.id);
  return { location, tickets: own, tone: hasOverdue(own) ? 'bad' : own.length ? 'has' : '' };
}

/* Этажи сверху вниз, как на настоящем здании */
export function floorsOf(
  locations: readonly Location[],
  tickets: readonly Ticket[],
  building: Building,
): FloorInfo[] {
  const inBuilding = locations.filter(l => l.building === building);
  const floors = [...new Set(inBuilding.map(l => l.floor))].sort((a, b) => b - a);
  return floors.map(floor => ({
    floor,
    rooms: inBuilding.filter(l => l.floor === floor).map(l => roomInfo(l, tickets)),
  }));
}

export const countInBuilding = (
  locations: readonly Location[],
  tickets: readonly Ticket[],
  building: Building,
): number =>
  tickets.filter(t => locations.find(l => l.id === t.location)?.building === building).length;

export const locLabel = (l: Location): string => `${BUILDINGS[l.building]}, ${l.floor} этаж`;
