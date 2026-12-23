import { describe, expect, it } from 'vitest';
import type { ReportSummary } from '@/shared/api';
import { barWidth, categoryRows, locationRows, priorityRows, statusRows } from '../rows';

const summary: ReportSummary = {
  total: 10,
  open: 6,
  by_status: { new: 3, closed: 4, done: 0, cancelled: 3 },
  by_priority: { low: 1, high: 2, critical: 3 },
  avg_rating: null,
  avg_resolution_hours: null,
};

describe('report bars', () => {
  it('statuses follow the reference order, without zero ones', () => {
    expect(statusRows(summary).map(r => [r.key, r.value])).toEqual([
      ['new', 3],
      ['closed', 4],
      ['cancelled', 3],
    ]);
  });

  it('priority starts from critical, alarming levels are marked', () => {
    const rows = priorityRows(summary);
    expect(rows.map(r => r.key)).toEqual(['critical', 'high', 'low']);
    expect(rows.map(r => r.tone)).toEqual(['bad', 'warn', undefined]);
  });

  it('categories in descending order with an overdue note, empty ones hidden', () => {
    const rows = categoryRows([
      { category: 'Plumbing', tickets: 2, overdue: 0 },
      { category: 'Electrical', tickets: 5, overdue: 2 },
      { category: 'Furniture', tickets: 0, overdue: 0 },
    ]);
    expect(rows.map(r => r.label)).toEqual(['Electrical', 'Plumbing']);
    expect(rows[0]?.note).toBe('2 overdue');
    expect(rows[1]?.note).toBeUndefined();
  });

  it('rooms keep the server order', () => {
    expect(locationRows([{ location: 'A-101', tickets: 4 }])).toEqual([
      { key: 'A-101', label: 'A-101', value: 4 },
    ]);
  });

  it('bar width is the share of the maximum, without dividing by zero', () => {
    expect(barWidth(5, 10)).toBe(50);
    expect(barWidth(0, 0)).toBe(0);
  });
});
