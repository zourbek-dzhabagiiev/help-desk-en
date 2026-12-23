import { BUILDINGS, type Building, PRIORITY, type Priority } from '@/shared/config';
import type { DraftValue } from '@/shared/lib/ui-prefs';

/* Draft key in ui-prefs */
export const DRAFT_KEY = 'new';

/* Fields of the new ticket form. The short names are the storage format in `desk-en.ui`, so an unfinished ticket isn’t lost after an update. */
export interface NewDraft {
  /* Selected category section */
  root: number | null;
  /* Final category: a subcategory, a section without subcategories, or -1 (“Other”) */
  cat: number | null;
  b: Building;
  f: number | null;
  loc: number | null;
  detail: string;
  title: string;
  desc: string;
  prio: Priority;
}

export const EMPTY_DRAFT: NewDraft = {
  root: null,
  cat: null,
  b: 'A',
  f: null,
  loc: null,
  detail: '',
  title: '',
  desc: '',
  prio: 'normal',
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

const int = (v: unknown): number | null => (Number.isInteger(v) ? (v as number) : null);
const text = (v: unknown): string => (typeof v === 'string' ? v : '');

const isBuilding = (v: unknown): v is Building =>
  typeof v === 'string' && Object.hasOwn(BUILDINGS, v);
const isPriority = (v: unknown): v is Priority =>
  typeof v === 'string' && Object.hasOwn(PRIORITY, v);

/* The draft lives in localStorage and may be corrupted: each field is checked separately */
export function parseDraft(raw: DraftValue | undefined): NewDraft {
  if (!isRecord(raw)) return EMPTY_DRAFT;
  return {
    root: int(raw.root),
    cat: int(raw.cat),
    b: isBuilding(raw.b) ? raw.b : EMPTY_DRAFT.b,
    f: int(raw.f),
    loc: int(raw.loc),
    detail: text(raw.detail),
    title: text(raw.title),
    desc: text(raw.desc),
    prio: isPriority(raw.prio) ? raw.prio : EMPTY_DRAFT.prio,
  };
}

export const isEmptyDraft = (d: NewDraft): boolean =>
  (Object.keys(EMPTY_DRAFT) as (keyof NewDraft)[]).every(k => d[k] === EMPTY_DRAFT[k]);
