import { PRIORITY, type Priority, STATUS, type Status } from '@/shared/config';
import type { ReportCategoryRow, ReportLocationRow, ReportSummary } from '@/shared/api';

export type BarTone = 'bad' | 'warn';

export interface BarRow {
  key: string;
  label: string;
  value: number;
  tone?: BarTone;
  /* A note next to the label, e.g. “2 overdue” */
  note?: string;
  /* Category name: the color is picked by it */
  category?: string;
}

const STATUS_KEYS = Object.keys(STATUS) as Status[];
/* From the most urgent to the calmest */
const PRIORITY_KEYS = (Object.keys(PRIORITY) as Priority[]).reverse();

const PRIORITY_TONE: Partial<Record<Priority, BarTone>> = { critical: 'bad', high: 'warn' };

export const statusRows = (s: ReportSummary): BarRow[] =>
  STATUS_KEYS.map(k => ({ key: k, label: STATUS[k], value: s.by_status[k] ?? 0 })).filter(
    r => r.value > 0,
  );

export const priorityRows = (s: ReportSummary): BarRow[] =>
  PRIORITY_KEYS.map(k => ({
    key: k,
    label: PRIORITY[k].l,
    value: s.by_priority[k] ?? 0,
    tone: PRIORITY_TONE[k],
  })).filter(r => r.value > 0);

export const categoryRows = (cats: readonly ReportCategoryRow[]): BarRow[] =>
  cats
    .filter(c => c.tickets > 0)
    .sort((a, b) => b.tickets - a.tickets)
    .map(c => ({
      key: c.category,
      label: c.category,
      value: c.tickets,
      note: c.overdue ? `${c.overdue} overdue` : undefined,
      category: c.category,
    }));

export const locationRows = (locs: readonly ReportLocationRow[]): BarRow[] =>
  locs.map(l => ({ key: l.location, label: l.location, value: l.tickets }));

/* Bar width as a percentage of the longest one; a zero maximum doesn’t divide by zero */
export const barWidth = (value: number, max: number): number => (value / Math.max(1, max)) * 100;
