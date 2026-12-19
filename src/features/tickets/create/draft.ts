import { BUILDINGS, type Building } from '@/domain/constants/campus';
import { PRIORITY, type Priority } from '@/domain/constants/priority';
import type { DraftValue } from '@/state/ui-prefs-storage';

/* Ключ черновика в ui-prefs — тот же, что был в старой версии */
export const DRAFT_KEY = 'new';

/* Поля формы создания заявки. Имена и формат совпадают с прежним черновиком в `desk.ui`,
   чтобы незаконченная заявка не пропала при переходе на новую версию. */
export interface NewDraft {
  /* Выбранный раздел категорий */
  root: number | null;
  /* Итоговая категория: подкатегория, сам раздел без подкатегорий или -1 («Другое») */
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

/* Черновик лежит в localStorage и мог быть испорчен: каждое поле проверяем отдельно */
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
