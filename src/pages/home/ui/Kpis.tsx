import { KpiCard } from '@/shared/ui';
import type { Overview } from '../model/overview';

export function Kpis({ queue, reactOver, over, inProgress }: Overview) {
  return (
    <div className="kpis">
      <KpiCard
        value={queue.length}
        label="Unassigned"
        to="/tickets?view=unassigned"
        detail="Waiting for assignment"
        icon="inbox"
      />
      <KpiCard
        value={reactOver.length}
        label="Response overdue"
        to="/tickets?view=unassigned"
        detail={reactOver.length ? 'Assign right now' : 'All on time'}
        icon="circle-alert"
        bad={reactOver.length > 0}
      />
      <KpiCard
        value={over.length}
        label="Resolution overdue"
        to="/tickets?view=overdue"
        detail={over.length ? 'Check with technicians' : 'Nothing overdue'}
        icon="clock"
        bad={over.length > 0}
      />
      <KpiCard
        value={inProgress.length}
        label="In progress"
        to="/tickets?view=progress"
        detail="Technicians are busy"
        icon="wrench"
      />
    </div>
  );
}
