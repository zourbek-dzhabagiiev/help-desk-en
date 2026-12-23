import { CountUp } from '@/shared/ui';
import type { StatCardData } from '../model/summary';

/* A counter that doesn’t link anywhere: unlike KpiCard, a report figure leads nowhere */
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
