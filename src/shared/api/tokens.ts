import { AUTH_KEY } from '@/shared/config/api';

export interface AuthTokens {
  access: string;
  refresh: string;
}

function read(): AuthTokens | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(AUTH_KEY) ?? 'null');
    if (raw && typeof raw === 'object' && 'access' in raw && 'refresh' in raw) {
      return raw as AuthTokens;
    }
    return null;
  } catch {
    return null;
  }
}

let current = read();

export const tokens = {
  get: (): AuthTokens | null => current,
  set(value: AuthTokens | null): void {
    current = value;
    if (value) localStorage.setItem(AUTH_KEY, JSON.stringify(value));
    else localStorage.removeItem(AUTH_KEY);
  },
};
