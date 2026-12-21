import { describe, expect, it } from 'vitest';
import {
  API_KEY,
  AUTH_KEY,
  DEMO_BASE,
  isLocalUrl,
  pickApiBase,
  type KeyValueStore,
} from '../base-url';

function memoryStore(initial: Record<string, string> = {}): KeyValueStore & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: k => void data.delete(k),
  };
}

const at = (hostname: string, search = '') => ({
  hostname,
  search,
  origin: `https://${hostname}`,
});

describe('isLocalUrl', () => {
  it('принимает только http(s) на localhost', () => {
    expect(isLocalUrl('http://localhost:8000/api/v1')).toBe(true);
    expect(isLocalUrl('http://127.0.0.1:8000')).toBe(true);
    expect(isLocalUrl('https://evil.example/api')).toBe(false);
    expect(isLocalUrl('ftp://localhost')).toBe(false);
    expect(isLocalUrl('не адрес')).toBe(false);
  });
});

describe('pickApiBase', () => {
  it('без настроек работает демо-API', () => {
    expect(pickApiBase(at('example.com'), memoryStore())).toBe(DEMO_BASE);
    expect(DEMO_BASE).toContain('.invalid');
  });

  it('адрес из VITE_API_URL: полный или путь на том же домене', () => {
    const external = 'https://api.example.com/api/v1/';
    expect(pickApiBase(at('example.com'), memoryStore(), external)).toBe(
      'https://api.example.com/api/v1',
    );
    expect(pickApiBase(at('example.com'), memoryStore(), '/api/v1')).toBe(
      'https://example.com/api/v1',
    );
  });

  it('смена адреса между сборками стирает токены', () => {
    const store = memoryStore();
    pickApiBase(at('example.com'), store, 'https://one.example.com');
    store.setItem(AUTH_KEY, '{}');
    pickApiBase(at('example.com'), store, 'https://one.example.com');
    expect(store.data.has(AUTH_KEY)).toBe(true);
    pickApiBase(at('example.com'), store, 'https://two.example.com');
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('токены неизвестного происхождения не переживают запуск', () => {
    const store = memoryStore({ [AUTH_KEY]: '{}' });
    pickApiBase(at('example.com'), store, 'https://two.example.com');
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('?api= на локальном хосте запоминается без хвостового слэша, токены стираются', () => {
    const store = memoryStore({ [AUTH_KEY]: '{}' });
    const base = pickApiBase(at('localhost', '?api=http://localhost:8000/api/v1/'), store);
    expect(base).toBe('http://localhost:8000/api/v1');
    expect(store.data.get(API_KEY)).toBe('http://localhost:8000/api/v1');
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('?api= с чужим адресом на localhost игнорируется', () => {
    const store = memoryStore();
    expect(pickApiBase(at('localhost', '?api=https://evil.example/api/v1'), store)).toBe(DEMO_BASE);
    expect(store.data.has(API_KEY)).toBe(false);
  });

  it('?api= не на localhost игнорируется, сохранённый адрес и токены удаляются', () => {
    const store = memoryStore({ [API_KEY]: 'http://localhost:8000', [AUTH_KEY]: '{}' });
    const base = pickApiBase(at('example.com', '?api=http://localhost:9000'), store);
    expect(base).toBe(DEMO_BASE);
    expect(store.data.has(API_KEY)).toBe(false);
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('?api=default сбрасывает сохранённый адрес', () => {
    const store = memoryStore({ [API_KEY]: 'http://localhost:8000' });
    expect(pickApiBase(at('localhost', '?api=default'), store)).toBe(DEMO_BASE);
    expect(store.data.has(API_KEY)).toBe(false);
  });

  it('сохранённый нелокальный адрес отбрасывается', () => {
    const store = memoryStore({ [API_KEY]: 'https://evil.example' });
    expect(pickApiBase(at('localhost'), store)).toBe(DEMO_BASE);
  });
});
