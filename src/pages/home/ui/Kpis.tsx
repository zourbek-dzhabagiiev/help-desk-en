import { KpiCard } from '@/shared/ui/KpiCard';
import type { Overview } from '../model/overview';

export function Kpis({ queue, reactOver, over, inProgress }: Overview) {
  return (
    <div className="kpis">
      <KpiCard
        value={queue.length}
        label="Без исполнителя"
        to="/tickets?view=unassigned"
        detail="Ждут назначения"
        icon="inbox"
      />
      <KpiCard
        value={reactOver.length}
        label="Реакция просрочена"
        to="/tickets?view=unassigned"
        detail={reactOver.length ? 'Назначьте прямо сейчас' : 'Всё в срок'}
        icon="circle-alert"
        bad={reactOver.length > 0}
      />
      <KpiCard
        value={over.length}
        label="Выполнение просрочено"
        to="/tickets?view=overdue"
        detail={over.length ? 'Проверьте исполнителей' : 'Просрочек нет'}
        icon="clock"
        bad={over.length > 0}
      />
      <KpiCard
        value={inProgress.length}
        label="В работе"
        to="/tickets?view=progress"
        detail="Исполнители заняты"
        icon="wrench"
      />
    </div>
  );
}
