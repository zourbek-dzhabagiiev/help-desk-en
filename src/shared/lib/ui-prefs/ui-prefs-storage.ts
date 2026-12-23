/* View preferences live in localStorage */
export const UI_KEY = 'desk-en.ui';
export const CUSTOM_PHOTO_KEY = 'campus-photo-en';

export const BACKGROUNDS = { booths: 'Booths', none: 'No background' } as const;
export type BuiltInBackground = keyof typeof BACKGROUNDS;
export type Background = BuiltInBackground | 'custom';
export type Theme = 'dark' | 'light';
export type Motion = 'on' | 'off';

export const DEFAULT_TRANSPARENCY = 80;

export type DraftValue = string | { readonly [field: string]: unknown };

export interface UiPrefs {
  theme: Theme;
  bg: Background;
  motion: Motion;
  /* The desktop sidebar is collapsed to icons */
  railOff: boolean;
  /* Glass transparency, 0–100 */
  transparency: number;
  /* Drafts keyed by ticket id (comment) or “new” (create form) */
  drafts: Readonly<Record<string, DraftValue>>;
}

export const DEFAULT_PREFS: UiPrefs = {
  theme: 'dark',
  bg: 'booths',
  motion: 'on',
  railOff: false,
  transparency: DEFAULT_TRANSPARENCY,
  drafts: {},
};

export const isBuiltInBackground = (v: unknown): v is BuiltInBackground =>
  typeof v === 'string' && Object.hasOwn(BACKGROUNDS, v);

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function readDrafts(raw: unknown): UiPrefs['drafts'] {
  if (!isRecord(raw)) return {};
  const drafts: Record<string, DraftValue> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string' || isRecord(value)) drafts[key] = value;
  }
  return drafts;
}

function readBackground(raw: unknown): Background {
  return isBuiltInBackground(raw) || raw === 'custom' ? raw : DEFAULT_PREFS.bg;
}

/* Invalid values fall back to defaults: anyone could have edited the storage.
   “motion” is read as before: anything but 'off' means on. */
export function parsePrefs(raw: unknown): UiPrefs {
  if (!isRecord(raw)) return DEFAULT_PREFS;
  const t = raw.transparency;
  return {
    theme: raw.theme === 'light' ? 'light' : 'dark',
    bg: readBackground(raw.bg),
    motion: raw.motion === 'off' ? 'off' : 'on',
    railOff: raw.rail === 'off',
    transparency: typeof t === 'number' && Number.isFinite(t) ? t : DEFAULT_TRANSPARENCY,
    drafts: readDrafts(raw.drafts),
  };
}

function readStored(storage: Storage): Record<string, unknown> {
  try {
    const raw: unknown = JSON.parse(storage.getItem(UI_KEY) ?? 'null');
    return isRecord(raw) ? raw : {};
  } catch {
    return {};
  }
}

export const loadPrefs = (storage: Storage): UiPrefs => parsePrefs(readStored(storage));

/* Unknown keys in desk-en.ui are kept as is: another screen may have written them */
export function savePrefs(storage: Storage, prefs: UiPrefs): void {
  const { railOff, ...rest } = prefs;
  const next = { ...readStored(storage), ...rest, rail: railOff ? 'off' : 'on' };
  try {
    storage.setItem(UI_KEY, JSON.stringify(next));
  } catch {
    /* storage is full or blocked: preferences last until reload */
  }
}

/* The ?bg=… address parameter picks a background temporarily (for screenshots and checks) */
export function backgroundFromQuery(search: string, current: Background): Background {
  const bg = new URLSearchParams(search).get('bg');
  return isBuiltInBackground(bg) ? bg : current;
}
