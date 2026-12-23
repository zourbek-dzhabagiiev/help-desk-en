import { isReportPeriod, type ReportPeriod } from './report-period';

export const PERIOD_LABEL: Record<ReportPeriod, string> = {
  '7': '7 days',
  '30': '30 days',
  '90': '90 days',
  all: 'All time',
};

export const DEFAULT_PERIOD: ReportPeriod = '30';

/* The period lives in the URL: `#/reports?p=7`. An unknown value means 30 days. */
export const parsePeriod = (raw: string | null): ReportPeriod =>
  isReportPeriod(raw) ? raw : DEFAULT_PERIOD;

export const periodSub = (period: ReportPeriod): string =>
  period === 'all'
    ? 'Tickets created: all time'
    : `Tickets created in the last ${PERIOD_LABEL[period]}`;
