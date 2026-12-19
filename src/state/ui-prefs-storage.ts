/* Настройки вида живут в localStorage под тем же ключом и в том же формате, что и в старой версии */
export const UI_KEY = 'desk.ui';
export const CUSTOM_PHOTO_KEY = 'campus-photo';

export const BACKGROUNDS = { booths: 'Кабинки', none: 'Без фона' } as const;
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
  /* Боковое меню на компьютере свёрнуто до значков */
  railOff: boolean;
  /* Прозрачность стекла, 0–100 */
  transparency: number;
  /* Черновики: ключ — id заявки (комментарий) или «new» (форма создания) */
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

/* Неверные значения заменяются умолчаниями: хранилище мог править кто угодно.
   «motion» читается так же, как раньше: всё, кроме 'off', означает «включено». */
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

/* Чужие ключи в desk.ui сохраняем как есть: их мог записать другой экран или старая версия */
export function savePrefs(storage: Storage, prefs: UiPrefs): void {
  const { railOff, ...rest } = prefs;
  const next = { ...readStored(storage), ...rest, rail: railOff ? 'off' : 'on' };
  try {
    storage.setItem(UI_KEY, JSON.stringify(next));
  } catch {
    /* хранилище переполнено или закрыто: настройки живут до перезагрузки */
  }
}

/* Параметр ?bg=… в адресе временно выбирает фон (для скриншотов и проверки) */
export function backgroundFromQuery(search: string, current: Background): Background {
  const bg = new URLSearchParams(search).get('bg');
  return isBuiltInBackground(bg) ? bg : current;
}
