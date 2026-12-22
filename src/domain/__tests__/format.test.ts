import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MS } from '@/shared/config/limits';
import {
  ago,
  dayDiff,
  firstName,
  formatDuration,
  formatFileSize,
  initials,
  plural,
  when,
} from '@/shared/lib/format/format';
import { NOW } from './factories';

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
    [0, '1 мин'],
    [20e3, '1 мин'],
    [5 * MS.minute, '5 мин'],
    [MS.hour, '1 ч'],
    [MS.hour + 30 * MS.minute, '1 ч 30 мин'],
    [23 * MS.hour + 59 * MS.minute, '23 ч 59 мин'],
    [MS.day, '1 д 0 ч'],
    [2 * MS.day + 3 * MS.hour + 40 * MS.minute, '2 д 3 ч'],
  ])('%i мс → %s', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });

  it('знак не влияет на результат', () => {
    expect(formatDuration(-90 * MS.minute)).toBe(formatDuration(90 * MS.minute));
  });
});

describe('formatFileSize', () => {
  it.each([
    [0, '1 КБ'],
    [1500, '2 КБ'],
    [1e6, '1000 КБ'],
    [1.5e6, '1,5 МБ'],
    [10e6, '10,0 МБ'],
  ])('%i байт → %s', (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});

describe('имена', () => {
  it('initials берёт первые буквы двух слов', () => {
    expect(initials('иван петров сидоров')).toBe('ИП');
    expect(initials('Анна')).toBe('А');
    expect(initials('')).toBe('?');
    expect(initials(null)).toBe('?');
  });

  it('firstName', () => {
    expect(firstName({ name: 'Иван Петров' })).toBe('Иван');
    expect(firstName(undefined)).toBe('');
  });
});

describe('даты относительно «сейчас»', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  const at = (dayShift: number, h: number, m: number) =>
    new Date(2026, 11, 18 + dayShift, h, m).toISOString();

  it('dayDiff считает календарные дни', () => {
    expect(dayDiff(at(0, 0, 5))).toBe(0);
    expect(dayDiff(at(-1, 23, 55))).toBe(-1);
    expect(dayDiff(at(1, 8, 0))).toBe(1);
  });

  it('when подставляет сегодня/вчера/завтра и время', () => {
    expect(when(at(0, 9, 5))).toBe('сегодня, 09:05');
    expect(when(at(-1, 18, 30))).toBe('вчера, 18:30');
    expect(when(at(1, 7, 0))).toBe('завтра, 07:00');
    expect(when(at(-5, 7, 0))).toMatch(/^\d{1,2} \S+, 07:00$/);
  });

  it('ago', () => {
    const back = (min: number) => new Date(NOW.getTime() - min * MS.minute).toISOString();
    expect(ago(back(0))).toBe('только что');
    expect(ago(back(5))).toBe('5 мин назад');
    expect(ago(back(59))).toBe('59 мин назад');
    expect(ago(back(150))).toBe('2 ч назад');
    expect(ago(at(-1, 10, 0))).toBe('вчера, 10:00');
  });
});
