import { describe, expect, it } from 'vitest';
import { reportQuery } from '@/state/queries/report-period';
import { parsePeriod, periodSub } from '../period';

describe('период отчёта', () => {
  it('берёт значение из адреса', () => {
    expect(parsePeriod('7')).toBe('7');
    expect(parsePeriod('all')).toBe('all');
  });

  it('неизвестное или пустое значение — 30 дней', () => {
    expect(parsePeriod(null)).toBe('30');
    expect(parsePeriod('365')).toBe('30');
  });

  it('подпись строится по периоду', () => {
    expect(periodSub('90')).toBe('Заявки, созданные за 90 дней');
    expect(periodSub('all')).toBe('Заявки, созданные за всё время');
  });

  it('за всё время фильтра по дате нет, за 7 дней — с шестого дня назад', () => {
    const now = new Date(2026, 11, 19, 12).getTime();
    expect(reportQuery('all', now)).toEqual({});
    expect(reportQuery('7', now)).toEqual({ date_from: '2026-12-13' });
  });
});
