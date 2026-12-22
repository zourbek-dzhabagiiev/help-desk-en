/* Тесты идут в Node: публичные API срезов тянут конфиг, который при импорте читает адрес страницы */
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
