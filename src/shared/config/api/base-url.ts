/* Адрес API. Правила безопасности:
   ?api= работает только когда приложение открыто с localhost и новый адрес тоже локальный.
   На других хостах сохранённый адрес удаляется, а при любой смене адреса токены стираются:
   чужому серверу их отдавать нельзя. */
export const API_KEY = 'desk-en.api';
export const AUTH_KEY = 'desk-en.auth';
const USED_KEY = 'desk-en.api.used';

/* Домен .invalid зарезервирован и не существует: демо-запросы не могут уйти наружу */
export const DEMO_BASE = 'https://demo.invalid/api/v1';

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;

export interface ApiLocation {
  hostname: string;
  search: string;
  origin: string;
}

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function isLocalUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return /^https?:$/.test(u.protocol) && LOCAL_HOST.test(u.hostname);
  } catch {
    return false;
  }
}

const trimSlash = (url: string): string => url.replace(/\/+$/, '');

/* Адрес из ?api=, запомненный на этом компьютере */
function savedBase(loc: ApiLocation, store: KeyValueStore): string | null {
  let saved = store.getItem(API_KEY);
  const setSaved = (value: string | null) => {
    if (value === saved) return;
    if (value) store.setItem(API_KEY, value);
    else store.removeItem(API_KEY);
    store.removeItem(AUTH_KEY);
    saved = value;
  };

  if (!LOCAL_HOST.test(loc.hostname)) setSaved(null);
  else {
    const query = new URLSearchParams(loc.search).get('api');
    if (query === 'default') setSaved(null);
    else if (query && isLocalUrl(query)) setSaved(trimSlash(query));
    if (saved && !isLocalUrl(saved)) setSaved(null);
  }
  return saved;
}

/* configured — адрес, заданный при сборке (VITE_API_URL); без него работает демо */
export function pickApiBase(loc: ApiLocation, store: KeyValueStore, configured?: string): string {
  const fallback = configured ? trimSlash(new URL(configured, loc.origin).href) : DEMO_BASE;
  const base = savedBase(loc, store) ?? fallback;
  const used = store.getItem(USED_KEY);
  if (used !== base) store.removeItem(AUTH_KEY);
  store.setItem(USED_KEY, base);
  return base;
}
