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
  it('empty and corrupted storage give defaults', () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(parsePrefs('abc')).toEqual(DEFAULT_PREFS);
    expect(parsePrefs([])).toEqual(DEFAULT_PREFS);
  });

  it('reads saved values', () => {
    const prefs = parsePrefs({
      theme: 'light',
      bg: 'none',
      motion: 'off',
      rail: 'off',
      transparency: 35,
      drafts: { 12: 'text', new: { title: 'Lamp' } },
    });
    expect(prefs).toEqual({
      theme: 'light',
      bg: 'none',
      motion: 'off',
      railOff: true,
      transparency: 35,
      drafts: { 12: 'text', new: { title: 'Lamp' } },
    });
  });

  it('“system” means animations are on', () => {
    expect(parsePrefs({ motion: 'system' }).motion).toBe('on');
  });

  it('an unknown background becomes “Booths”, a custom one stays', () => {
    expect(parsePrefs({ bg: 'ocean' }).bg).toBe('booths');
    expect(parsePrefs({ bg: 'custom' }).bg).toBe('custom');
  });

  it('transparency 0 is kept, a non-number gives the default', () => {
    expect(parsePrefs({ transparency: 0 }).transparency).toBe(0);
    expect(parsePrefs({ transparency: '40' }).transparency).toBe(80);
  });
});

describe('savePrefs', () => {
  let store: Storage;
  beforeEach(() => {
    store = storage();
  });

  it('writes to desk-en.ui and reads back', () => {
    const prefs = { ...DEFAULT_PREFS, theme: 'light' as const, railOff: true };
    savePrefs(store, prefs);
    expect(loadPrefs(store)).toEqual(prefs);
    expect(JSON.parse(store.getItem(UI_KEY) ?? '{}')).toMatchObject({ rail: 'off' });
  });

  it('doesn’t erase unknown keys', () => {
    store.setItem(UI_KEY, JSON.stringify({ foreignKey: 1 }));
    savePrefs(store, DEFAULT_PREFS);
    expect(JSON.parse(store.getItem(UI_KEY) ?? '{}')).toMatchObject({ foreignKey: 1 });
  });
});

describe('backgroundFromQuery', () => {
  it('takes a built-in background from ?bg=', () => {
    expect(backgroundFromQuery('?bg=none', 'booths')).toBe('none');
  });
  it('ignores an unknown value', () => {
    expect(backgroundFromQuery('?bg=zzz', 'custom')).toBe('custom');
    expect(backgroundFromQuery('', 'booths')).toBe('booths');
  });
});
