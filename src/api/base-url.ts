/* Адрес API. Правила безопасности из legacy/js/config.js:
   ?api= работает только когда приложение открыто с localhost и новый адрес тоже локальный.
   На других хостах сохранённый адрес удаляется, а при любой смене адреса токены стираются:
   чужому серверу их отдавать нельзя. */
export const API_KEY = 'desk.api';
export const AUTH_KEY = 'desk.auth';

const STAND = 'https://urkash.194-5-65-28.sslip.io/api/v1';
const SAME_ORIGIN_HOSTS = /(^|\.)urkash\.(194-5-65-28\.sslip\.io|tetrixuno\.ru)$/;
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

export function pickApiBase(loc: ApiLocation, store: KeyValueStore): string {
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
    else if (query && isLocalUrl(query)) setSaved(query.replace(/\/+$/, ''));
    if (saved && !isLocalUrl(saved)) setSaved(null);
  }

  if (saved) return saved;
  if (SAME_ORIGIN_HOSTS.test(loc.hostname)) return loc.origin + '/api/v1';
  return STAND;
}
