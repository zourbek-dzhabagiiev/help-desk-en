import { isReportPeriod, type ReportPeriod } from '@/state/queries/report-period';

export const PERIOD_LABEL: Record<ReportPeriod, string> = {
  '7': '7 дней',
  '30': '30 дней',
  '90': '90 дней',
  all: 'Всё время',
};

export const DEFAULT_PERIOD: ReportPeriod = '30';

/* Период живёт в адресе: `#/reports?p=7`. Неизвестное значение — 30 дней, как раньше. */
export const parsePeriod = (raw: string | null): ReportPeriod =>
  isReportPeriod(raw) ? raw : DEFAULT_PERIOD;

export const periodSub = (period: ReportPeriod): string =>
  `Заявки, созданные за ${PERIOD_LABEL[period].toLowerCase()}`;
