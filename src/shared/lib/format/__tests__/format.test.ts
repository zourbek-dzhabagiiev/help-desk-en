import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MS } from '@/shared/config';
import {
  ago,
  dayDiff,
  firstName,
  formatDuration,
  formatFileSize,
  initials,
  plural,
  when,
} from '../format';
import { NOW } from '@/shared/lib/testing';

describe('plural', () => {
  const word = (n: number) => plural(n, 'заявка', 'заявки', 'заявок');

  it.each([
    [0, 'заявок'],
    [1, 'заявка'],
    [2, 'заявки'],
    [4, 'заявки'],
    [5, 'заявок'],
    [11, 'заявок'],
    [12, 'заявок'],
    [14, 'заявок'],
    [21, 'заявка'],
    [22, 'заявки'],
    [25, 'заявок'],
    [101, 'заявка'],
    [111, 'заявок'],
    [112, 'заявок'],
  ])('%i → %s', (n, expected) => {
    expect(word(n)).toBe(expected);
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '1m'],
    [20e3, '1m'],
    [5 * MS.minute, '5m'],
    [MS.hour, '1h'],
    [MS.hour + 30 * MS.minute, '1h 30m'],
    [23 * MS.hour + 59 * MS.minute, '23h 59m'],
    [MS.day, '1d 0h'],
    [2 * MS.day + 3 * MS.hour + 40 * MS.minute, '2d 3h'],
  ])('%i ms → %s', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });

  it('the sign doesn’t affect the result', () => {
    expect(formatDuration(-90 * MS.minute)).toBe(formatDuration(90 * MS.minute));
  });
});

describe('formatFileSize', () => {
  it.each([
    [0, '1 KB'],
    [1500, '2 KB'],
    [1e6, '1000 KB'],
    [1.5e6, '1,5 MB'],
    [10e6, '10,0 MB'],
  ])('%i bytes → %s', (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});

describe('names', () => {
  it('initials takes the first letters of two words', () => {
    expect(initials('john paul smith')).toBe('JP');
    expect(initials('Anna')).toBe('A');
    expect(initials('')).toBe('?');
    expect(initials(null)).toBe('?');
  });

  it('firstName', () => {
    expect(firstName({ name: 'John Peter' })).toBe('John');
    expect(firstName(undefined)).toBe('');
  });
});

describe('dates relative to “now”', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  const at = (dayShift: number, h: number, m: number) =>
    new Date(2026, 11, 18 + dayShift, h, m).toISOString();

  it('dayDiff counts calendar days', () => {
    expect(dayDiff(at(0, 0, 5))).toBe(0);
    expect(dayDiff(at(-1, 23, 55))).toBe(-1);
    expect(dayDiff(at(1, 8, 0))).toBe(1);
  });

  it('when puts today/yesterday/tomorrow and the time', () => {
    expect(when(at(0, 9, 5))).toBe('today, 09:05');
    expect(when(at(-1, 18, 30))).toBe('yesterday, 18:30');
    expect(when(at(1, 7, 0))).toBe('tomorrow, 07:00');
    expect(when(at(-5, 7, 0))).toMatch(/^\d{1,2} \S+, 07:00$/);
  });

  it('ago', () => {
    const back = (min: number) => new Date(NOW.getTime() - min * MS.minute).toISOString();
    expect(ago(back(0))).toBe('just now');
    expect(ago(back(5))).toBe('5m ago');
    expect(ago(back(59))).toBe('59m ago');
    expect(ago(back(150))).toBe('2h ago');
    expect(ago(at(-1, 10, 0))).toBe('yesterday, 10:00');
  });
});
