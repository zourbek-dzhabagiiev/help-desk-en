import { describe, expect, it } from 'vitest';
import { reportQuery } from '../report-period';
import { queryKeys } from '@/shared/api';

const NOW = new Date(2026, 11, 18, 12).getTime();

describe('reportQuery', () => {
  it('“all time” has no boundary', () => {
    expect(reportQuery('all', NOW)).toEqual({});
  });

  it('7 days include today', () => {
    expect(reportQuery('7', NOW)).toEqual({ date_from: '2026-12-12' });
  });

  it('an unknown period means 30 days', () => {
    expect(reportQuery('abc', NOW)).toEqual({ date_from: '2026-11-19' });
    expect(reportQuery(undefined, NOW)).toEqual(reportQuery('30', NOW));
  });
});

describe('queryKeys', () => {
  it('ticket keys sit under a common prefix', () => {
    expect(queryKeys.tickets.list.slice(0, 1)).toEqual(queryKeys.tickets.all);
    expect(queryKeys.tickets.detail(5).slice(0, 1)).toEqual(queryKeys.tickets.all);
  });

  it('cards of different tickets and reports of different periods don’t collide', () => {
    expect(queryKeys.tickets.detail(1)).not.toEqual(queryKeys.tickets.detail(2));
    expect(queryKeys.reports({ date_from: 'a' })).not.toEqual(queryKeys.reports({}));
  });
});
