import { describe, expect, it } from 'vitest';
import { mapReports } from '../reports-data';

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
