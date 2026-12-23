import type { ReportSla, ReportSummary, SlaBucket } from '@/shared/api';
import { decimalText, percentText } from './format';

export interface StatCardData {
  key: string;
  value: string;
  label: string;
  detail: string;
  bad?: boolean;
}

/* Below this percentage the SLA card is highlighted in red */
const SLA_WARN_BELOW = 80;

function slaCard(key: string, label: string, b: SlaBucket): StatCardData {
  return {
    key,
    value: percentText(b.on_time_percent),
    label,
    detail: b.total ? `${b.on_time} of ${b.total} on time` : 'No data',
    bad: b.total > 0 && (b.on_time_percent ?? 100) < SLA_WARN_BELOW,
  };
}

export function summaryCards(s: ReportSummary, sla: ReportSla): StatCardData[] {
  const hours = s.avg_resolution_hours === null ? '—' : `${decimalText(s.avg_resolution_hours)} h`;
  return [
    {
      key: 'total',
      value: String(s.total),
      label: 'Created',
      detail: `${s.open} open, ${s.by_status.closed ?? 0} closed`,
    },
    slaCard('reaction', 'On-time response', sla.reaction),
    slaCard('completion', 'On-time resolution', sla.completion),
    {
      key: 'rating',
      value: decimalText(s.avg_rating),
      label: 'Average rating',
      detail: `Avg. resolution time: ${hours}`,
    },
  ];
}
