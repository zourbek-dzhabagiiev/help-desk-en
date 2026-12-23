/* API address. Security rules:
   ?api= works only when the app is opened from localhost and the new address is local too.
   On other hosts the saved address is removed, and any change of address erases the tokens:
   they must never reach someone else's server. */
export const API_KEY = 'desk-en.api';
export const AUTH_KEY = 'desk-en.auth';
const USED_KEY = 'desk-en.api.used';

/* The .invalid domain is reserved and doesn’t exist: demo requests can’t leave the browser */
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

/* The ?api= address remembered on this computer */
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

/* configured: the address set at build time (VITE_API_URL); without it the demo runs */
export function pickApiBase(loc: ApiLocation, store: KeyValueStore, configured?: string): string {
  const fallback = configured ? trimSlash(new URL(configured, loc.origin).href) : DEMO_BASE;
  const base = savedBase(loc, store) ?? fallback;
  const used = store.getItem(USED_KEY);
  if (used !== base) store.removeItem(AUTH_KEY);
  store.setItem(USED_KEY, base);
  return base;
}
