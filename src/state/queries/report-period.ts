import { MS } from '@/domain/constants/limits';
import type { ReportPeriodQuery } from '@/domain/types';

export const REPORT_PERIODS = ['7', '30', '90', 'all'] as const;
export type ReportPeriod = (typeof REPORT_PERIODS)[number];

export const isReportPeriod = (v: unknown): v is ReportPeriod => REPORT_PERIODS.some(p => p === v);

/* Период отчёта → date_from для API. Неизвестное значение — 30 дней, как раньше. */
export function reportQuery(period: unknown, now: number = Date.now()): ReportPeriodQuery {
  const p: ReportPeriod = isReportPeriod(period) ? period : '30';
  if (p === 'all') return {};
  const from = new Date(now - (Number(p) - 1) * MS.day);
  return { date_from: from.toLocaleDateString('sv-SE') };
}
