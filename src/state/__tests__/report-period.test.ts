import { describe, expect, it } from 'vitest';
import { reportQuery } from '../queries/report-period';
import { queryKeys } from '@/shared/api/query-keys';

const NOW = new Date(2026, 11, 18, 12).getTime();

describe('reportQuery', () => {
  it('«за всё время» — без границы', () => {
    expect(reportQuery('all', NOW)).toEqual({});
  });

  it('7 дней включают сегодня', () => {
    expect(reportQuery('7', NOW)).toEqual({ date_from: '2026-12-12' });
  });

  it('неизвестный период — 30 дней', () => {
    expect(reportQuery('abc', NOW)).toEqual({ date_from: '2026-11-19' });
    expect(reportQuery(undefined, NOW)).toEqual(reportQuery('30', NOW));
  });
});

describe('queryKeys', () => {
  it('ключи заявок лежат под общим префиксом', () => {
    expect(queryKeys.tickets.list.slice(0, 1)).toEqual(queryKeys.tickets.all);
    expect(queryKeys.tickets.detail(5).slice(0, 1)).toEqual(queryKeys.tickets.all);
  });

  it('карточки разных заявок и отчёты разных периодов не пересекаются', () => {
    expect(queryKeys.tickets.detail(1)).not.toEqual(queryKeys.tickets.detail(2));
    expect(queryKeys.reports({ date_from: 'a' })).not.toEqual(queryKeys.reports({}));
  });
});
