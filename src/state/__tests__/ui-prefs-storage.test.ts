import { beforeEach, describe, expect, it } from 'vitest';
import {
  backgroundFromQuery,
  DEFAULT_PREFS,
  loadPrefs,
  parsePrefs,
  savePrefs,
  UI_KEY,
} from '../ui-prefs-storage';

class MemoryStorage implements Pick<Storage, 'getItem' | 'setItem'> {
  private data = new Map<string, string>();
  getItem = (k: string) => this.data.get(k) ?? null;
  setItem = (k: string, v: string) => void this.data.set(k, v);
}

const storage = () => new MemoryStorage() as unknown as Storage;

describe('parsePrefs', () => {
  it('пустое и испорченное хранилище дают умолчания', () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(parsePrefs('abc')).toEqual(DEFAULT_PREFS);
    expect(parsePrefs([])).toEqual(DEFAULT_PREFS);
  });

  it('читает значения в формате старой версии', () => {
    const prefs = parsePrefs({
      theme: 'light',
      bg: 'none',
      motion: 'off',
      rail: 'off',
      transparency: 35,
      drafts: { 12: 'текст', new: { title: 'Лампа' } },
    });
    expect(prefs).toEqual({
      theme: 'light',
      bg: 'none',
      motion: 'off',
      railOff: true,
      transparency: 35,
      drafts: { 12: 'текст', new: { title: 'Лампа' } },
    });
  });

  it('прежнее «как в системе» означает «анимации включены»', () => {
    expect(parsePrefs({ motion: 'system' }).motion).toBe('on');
  });

  it('неизвестный фон заменяется на «Кабинки», свой фон остаётся', () => {
    expect(parsePrefs({ bg: 'ocean' }).bg).toBe('booths');
    expect(parsePrefs({ bg: 'custom' }).bg).toBe('custom');
  });

  it('прозрачность 0 сохраняется, нечисловая — умолчание', () => {
    expect(parsePrefs({ transparency: 0 }).transparency).toBe(0);
    expect(parsePrefs({ transparency: '40' }).transparency).toBe(80);
  });
});

describe('savePrefs', () => {
  let store: Storage;
  beforeEach(() => {
    store = storage();
  });

  it('пишет в desk.ui и читается обратно', () => {
    const prefs = { ...DEFAULT_PREFS, theme: 'light' as const, railOff: true };
    savePrefs(store, prefs);
    expect(loadPrefs(store)).toEqual(prefs);
    expect(JSON.parse(store.getItem(UI_KEY) ?? '{}')).toMatchObject({ rail: 'off' });
  });

  it('не стирает чужие ключи', () => {
    store.setItem(UI_KEY, JSON.stringify({ legacyKey: 1 }));
    savePrefs(store, DEFAULT_PREFS);
    expect(JSON.parse(store.getItem(UI_KEY) ?? '{}')).toMatchObject({ legacyKey: 1 });
  });
});

describe('backgroundFromQuery', () => {
  it('берёт встроенный фон из ?bg=', () => {
    expect(backgroundFromQuery('?bg=none', 'booths')).toBe('none');
  });
  it('игнорирует неизвестное значение', () => {
    expect(backgroundFromQuery('?bg=zzz', 'custom')).toBe('custom');
    expect(backgroundFromQuery('', 'booths')).toBe('booths');
  });
});
