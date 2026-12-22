import { describe, expect, it } from 'vitest';
import type { ReportSummary } from '@/shared/api/reports-model';
import { barWidth, categoryRows, locationRows, priorityRows, statusRows } from '../rows';

const summary: ReportSummary = {
  total: 10,
  open: 6,
  by_status: { new: 3, closed: 4, done: 0, cancelled: 3 },
  by_priority: { low: 1, high: 2, critical: 3 },
  avg_rating: null,
  avg_resolution_hours: null,
};

describe('столбцы отчёта', () => {
  it('статусы идут в порядке справочника, без нулевых', () => {
    expect(statusRows(summary).map(r => [r.key, r.value])).toEqual([
      ['new', 3],
      ['closed', 4],
      ['cancelled', 3],
    ]);
  });

  it('срочность — от критической, тревожные уровни помечены', () => {
    const rows = priorityRows(summary);
    expect(rows.map(r => r.key)).toEqual(['critical', 'high', 'low']);
    expect(rows.map(r => r.tone)).toEqual(['bad', 'warn', undefined]);
  });

  it('категории по убыванию, с припиской о просрочке, пустые скрыты', () => {
    const rows = categoryRows([
      { category: 'Сантехника', tickets: 2, overdue: 0 },
      { category: 'Электрика', tickets: 5, overdue: 2 },
      { category: 'Мебель', tickets: 0, overdue: 0 },
    ]);
    expect(rows.map(r => r.label)).toEqual(['Электрика', 'Сантехника']);
    expect(rows[0]?.note).toBe('просрочено 2');
    expect(rows[1]?.note).toBeUndefined();
  });

  it('помещения сохраняют порядок сервера', () => {
    expect(locationRows([{ location: 'А-101', tickets: 4 }])).toEqual([
      { key: 'А-101', label: 'А-101', value: 4 },
    ]);
  });

  it('ширина полосы — доля от максимума, без деления на ноль', () => {
    expect(barWidth(5, 10)).toBe(50);
    expect(barWidth(0, 0)).toBe(0);
  });
});
