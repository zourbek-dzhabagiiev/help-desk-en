import { describe, expect, it } from 'vitest';
import { reportQuery } from '../report-period';
import { parsePeriod, periodSub } from '../period';

describe('report period', () => {
  it('takes the value from the URL', () => {
    expect(parsePeriod('7')).toBe('7');
    expect(parsePeriod('all')).toBe('all');
  });

  it('an unknown or empty value means 30 days', () => {
    expect(parsePeriod(null)).toBe('30');
    expect(parsePeriod('365')).toBe('30');
  });

  it('the subtitle is built from the period', () => {
    expect(periodSub('90')).toBe('Tickets created in the last 90 days');
    expect(periodSub('all')).toBe('Tickets created: all time');
  });

  it('all time has no date filter, 7 days starts six days back', () => {
    const now = new Date(2026, 11, 19, 12).getTime();
    expect(reportQuery('all', now)).toEqual({});
    expect(reportQuery('7', now)).toEqual({ date_from: '2026-12-13' });
  });
});
