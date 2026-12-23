/* Tests run in Node: slice public APIs pull in the config, which reads the page address on import */
const store = new Map<string, string>();

Object.defineProperty(globalThis, 'location', {
  configurable: true,
  writable: true,
  value: { hostname: 'localhost', search: '', origin: 'http://localhost' },
});
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  writable: true,
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear(),
  },
});
