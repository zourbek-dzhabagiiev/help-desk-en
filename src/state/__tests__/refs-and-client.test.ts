import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import { shouldRetry } from '../query-client';
import { mapReports } from '../queries/reports-data';

describe('mapReports', () => {
  it('переименовывает списки в сокращённые поля моделей', () => {
    const summary = {
      total: 1,
      open: 1,
      by_status: {},
      by_priority: {},
      avg_rating: null,
      avg_resolution_hours: null,
    };
    const sla = {
      reaction: { total: 0, on_time: 0, on_time_percent: null },
      completion: { total: 0, on_time: 0, on_time_percent: null },
    };
    const cats = [{ category: 'IT', tickets: 2, overdue: 0 }];
    const r = mapReports({ summary, sla, categories: cats, locations: [], executors: [] });
    expect(r.cats).toBe(cats);
    expect(r.locs).toEqual([]);
    expect(r.execs).toEqual([]);
  });
});

describe('shouldRetry', () => {
  it('не повторяет ответы 4xx', () => {
    expect(shouldRetry(0, new ApiError(404))).toBe(false);
    expect(shouldRetry(0, new ApiError(401))).toBe(false);
  });

  it('повторяет сбой связи и сервера один раз', () => {
    expect(shouldRetry(0, new ApiError(0))).toBe(true);
    expect(shouldRetry(0, new ApiError(500))).toBe(true);
    expect(shouldRetry(1, new ApiError(500))).toBe(false);
  });
});
