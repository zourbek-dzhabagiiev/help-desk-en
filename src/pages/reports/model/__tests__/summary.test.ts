import { describe, expect, it } from 'vitest';
import type { ReportSla, ReportSummary } from '@/shared/api';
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

describe('report counters', () => {
  const [created, reaction, completion, rating] = summaryCards(summary, sla);

  it('created: open and closed', () => {
    expect(created).toMatchObject({ value: '12', detail: '5 open, 4 closed' });
  });

  it('SLA below 80% is highlighted', () => {
    expect(reaction).toMatchObject({ value: '90 %', detail: '9 of 10 on time', bad: false });
    expect(completion).toMatchObject({ value: '60 %', bad: true });
  });

  it('rating and average resolution time', () => {
    expect(rating).toMatchObject({ value: '4,5', detail: 'Avg. resolution time: 7,3 h' });
  });

  it('without data SLA raises no alarm and the rating is a dash', () => {
    const empty = { total: 0, on_time: 0, on_time_percent: null };
    const cards = summaryCards(
      { ...summary, avg_rating: null, avg_resolution_hours: null },
      { reaction: empty, completion: empty },
    );
    expect(cards[1]).toMatchObject({ value: '—', detail: 'No data', bad: false });
    expect(cards[3]).toMatchObject({ value: '—', detail: 'Avg. resolution time: —' });
  });
});
