import type { ReportSla, ReportSummary, SlaBucket } from '@/shared/api/reports-model';
import { decimalText, percentText } from './format';

export interface StatCardData {
  key: string;
  value: string;
  label: string;
  detail: string;
  bad?: boolean;
}

/* Ниже этого процента SLA-карточка подсвечивается красным */
const SLA_WARN_BELOW = 80;

function slaCard(key: string, label: string, b: SlaBucket): StatCardData {
  return {
    key,
    value: percentText(b.on_time_percent),
    label,
    detail: b.total ? `${b.on_time} из ${b.total} вовремя` : 'Нет данных',
    bad: b.total > 0 && (b.on_time_percent ?? 100) < SLA_WARN_BELOW,
  };
}

export function summaryCards(s: ReportSummary, sla: ReportSla): StatCardData[] {
  const hours = s.avg_resolution_hours === null ? '—' : `${decimalText(s.avg_resolution_hours)} ч`;
  return [
    {
      key: 'total',
      value: String(s.total),
      label: 'Создано',
      detail: `${s.open} открыто, ${s.by_status.closed ?? 0} закрыто`,
    },
    slaCard('reaction', 'Реакция вовремя', sla.reaction),
    slaCard('completion', 'Выполнение вовремя', sla.completion),
    {
      key: 'rating',
      value: decimalText(s.avg_rating),
      label: 'Средняя оценка',
      detail: `Среднее решение: ${hours}`,
    },
  ];
}
