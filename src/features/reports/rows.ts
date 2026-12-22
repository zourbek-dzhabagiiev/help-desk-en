import { PRIORITY, type Priority } from '@/shared/config/priority';
import { STATUS, type Status } from '@/shared/config/statuses';
import type {
  ReportCategoryRow,
  ReportLocationRow,
  ReportSummary,
} from '@/shared/api/reports-model';

export type BarTone = 'bad' | 'warn';

export interface BarRow {
  key: string;
  label: string;
  value: number;
  tone?: BarTone;
  /* Приписка рядом с подписью, например «просрочено 2» */
  note?: string;
  /* Название категории: по нему подбирается цвет */
  category?: string;
}

const STATUS_KEYS = Object.keys(STATUS) as Status[];
/* От самого срочного к самому спокойному */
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
      note: c.overdue ? `просрочено ${c.overdue}` : undefined,
      category: c.category,
    }));

export const locationRows = (locs: readonly ReportLocationRow[]): BarRow[] =>
  locs.map(l => ({ key: l.location, label: l.location, value: l.tickets }));

/* Ширина полосы в процентах от самой длинной; нулевой максимум не делит на ноль */
export const barWidth = (value: number, max: number): number => (value / Math.max(1, max)) * 100;
