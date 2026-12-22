import { describe, expect, it } from 'vitest';
import type { ReportSla, ReportSummary } from '@/shared/api/reports-model';
import { summaryCards } from '../summary';

const summary: ReportSummary = {
  total: 12,
  open: 5,
  by_status: { closed: 4 },
  by_priority: {},
  avg_rating: 4.5,
  avg_resolution_hours: 7.25,
};
const sla: ReportSla = {
  reaction: { total: 10, on_time: 9, on_time_percent: 90 },
  completion: { total: 5, on_time: 3, on_time_percent: 60 },
};

describe('счётчики отчёта', () => {
  const [created, reaction, completion, rating] = summaryCards(summary, sla);

  it('создано: открытые и закрытые', () => {
    expect(created).toMatchObject({ value: '12', detail: '5 открыто, 4 закрыто' });
  });

  it('SLA ниже 80 % подсвечивается', () => {
    expect(reaction).toMatchObject({ value: '90 %', detail: '9 из 10 вовремя', bad: false });
    expect(completion).toMatchObject({ value: '60 %', bad: true });
  });

  it('оценка и среднее время решения', () => {
    expect(rating).toMatchObject({ value: '4,5', detail: 'Среднее решение: 7,3 ч' });
  });

  it('без данных SLA не тревожит, а оценка — тире', () => {
    const empty = { total: 0, on_time: 0, on_time_percent: null };
    const cards = summaryCards(
      { ...summary, avg_rating: null, avg_resolution_hours: null },
      { reaction: empty, completion: empty },
    );
    expect(cards[1]).toMatchObject({ value: '—', detail: 'Нет данных', bad: false });
    expect(cards[3]).toMatchObject({ value: '—', detail: 'Среднее решение: —' });
  });
});
