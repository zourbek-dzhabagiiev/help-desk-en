import type { Building } from '@/shared/config/campus';
import type { Category, Location } from '@/entities/ticket/model/ticket';
import { EMPTY_DRAFT, type NewDraft } from '../draft';

export const draftOf = (over: Partial<NewDraft> = {}): NewDraft => ({ ...EMPTY_DRAFT, ...over });

export const room = (id: number, building: Building, floor: number, active = true): Location => ({
  id,
  building,
  floor,
  zone: 'cluster',
  name: `Кабинет ${id}`,
  active,
});

export const LOCATIONS: Location[] = [
  room(1, 'A', 1),
  room(2, 'A', 2),
  room(3, 'A', 2),
  room(4, 'A', 3, false),
  room(5, 'B', 1),
];

const cat = (id: number, parent: number | null, active = true): Category => ({
  id,
  name: `Категория ${id}`,
  parent,
  active,
});

export const CATEGORIES: Category[] = [
  cat(1, null),
  cat(11, 1),
  cat(12, 1),
  cat(13, 1, false),
  cat(2, null),
  cat(3, null, false),
  cat(-1, null),
];
