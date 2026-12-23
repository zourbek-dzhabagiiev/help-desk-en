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
  it('accepts only http(s) on localhost', () => {
    expect(isLocalUrl('http://localhost:8000/api/v1')).toBe(true);
    expect(isLocalUrl('http://127.0.0.1:8000')).toBe(true);
    expect(isLocalUrl('https://evil.example/api')).toBe(false);
    expect(isLocalUrl('ftp://localhost')).toBe(false);
    expect(isLocalUrl('not a URL')).toBe(false);
  });
});

describe('pickApiBase', () => {
  it('uses the demo API without any settings', () => {
    expect(pickApiBase(at('example.com'), memoryStore())).toBe(DEMO_BASE);
    expect(DEMO_BASE).toContain('.invalid');
  });

  it('address from VITE_API_URL: full or a path on the same domain', () => {
    const external = 'https://api.example.com/api/v1/';
    expect(pickApiBase(at('example.com'), memoryStore(), external)).toBe(
      'https://api.example.com/api/v1',
    );
    expect(pickApiBase(at('example.com'), memoryStore(), '/api/v1')).toBe(
      'https://example.com/api/v1',
    );
  });

  it('a new address between builds erases the tokens', () => {
    const store = memoryStore();
    pickApiBase(at('example.com'), store, 'https://one.example.com');
    store.setItem(AUTH_KEY, '{}');
    pickApiBase(at('example.com'), store, 'https://one.example.com');
    expect(store.data.has(AUTH_KEY)).toBe(true);
    pickApiBase(at('example.com'), store, 'https://two.example.com');
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('tokens of unknown origin don’t survive startup', () => {
    const store = memoryStore({ [AUTH_KEY]: '{}' });
    pickApiBase(at('example.com'), store, 'https://two.example.com');
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('?api= on a local host is saved without the trailing slash, tokens are erased', () => {
    const store = memoryStore({ [AUTH_KEY]: '{}' });
    const base = pickApiBase(at('localhost', '?api=http://localhost:8000/api/v1/'), store);
    expect(base).toBe('http://localhost:8000/api/v1');
    expect(store.data.get(API_KEY)).toBe('http://localhost:8000/api/v1');
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('?api= with a foreign address on localhost is ignored', () => {
    const store = memoryStore();
    expect(pickApiBase(at('localhost', '?api=https://evil.example/api/v1'), store)).toBe(DEMO_BASE);
    expect(store.data.has(API_KEY)).toBe(false);
  });

  it('?api= off localhost is ignored, the saved address and tokens are removed', () => {
    const store = memoryStore({ [API_KEY]: 'http://localhost:8000', [AUTH_KEY]: '{}' });
    const base = pickApiBase(at('example.com', '?api=http://localhost:9000'), store);
    expect(base).toBe(DEMO_BASE);
    expect(store.data.has(API_KEY)).toBe(false);
    expect(store.data.has(AUTH_KEY)).toBe(false);
  });

  it('?api=default resets the saved address', () => {
    const store = memoryStore({ [API_KEY]: 'http://localhost:8000' });
    expect(pickApiBase(at('localhost', '?api=default'), store)).toBe(DEMO_BASE);
    expect(store.data.has(API_KEY)).toBe(false);
  });

  it('a saved non-local address is discarded', () => {
    const store = memoryStore({ [API_KEY]: 'https://evil.example' });
    expect(pickApiBase(at('localhost'), store)).toBe(DEMO_BASE);
  });
});
