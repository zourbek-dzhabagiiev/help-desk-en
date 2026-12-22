import { CountUp } from '@/shared/ui/CountUp';
import type { StatCardData } from '../model/summary';

/* Счётчик без перехода: в отличие от KpiCard, показатель отчёта никуда не ведёт */
export function StatCard({ value, label, detail, bad }: Omit<StatCardData, 'key'>) {
  return (
    <div className={bad ? 'panel kpi bad' : 'panel kpi'}>
      <span className="v">
        <CountUp value={value} />
      </span>
      <span className="l">{label}</span>
      <span className="d">{detail}</span>
    </div>
  );
}
