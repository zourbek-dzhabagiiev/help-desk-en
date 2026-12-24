import { Avatar, Panel } from '@/shared/ui';
import type { ExecutorLoad } from '@/features/ticket-actions';
import { loadTone, loadWidth } from '../model/overview';

function LoadBar({ row, max }: { row: ExecutorLoad; max: number }) {
  const tone = loadTone(row);
  return (
    <div className="bar load">
      <span className="who">
        <Avatar name={row.user.name} />
        <b>{row.user.name}</b>
      </span>
      <span className="num muted">
        {row.prog} in progress, {row.wait} waiting to start
        {row.over > 0 && (
          <>
            , <span className="text-danger">{row.over} overdue</span>
          </>
        )}
      </span>
      <span className="track">
        <span className={`fill ${tone}`} style={{ width: `${loadWidth(row.total, max)}%` }} />
      </span>
    </div>
  );
}

export function LoadPanel({ load, max }: { load: readonly ExecutorLoad[]; max: number }) {
  return (
    <Panel title="Technicians now">
      <div className="pb bars pt-4">
        {load.map(row => (
          <LoadBar key={row.user.id} row={row} max={max} />
        ))}
        <p className="hint">Technicians are sorted by workload, least busy first.</p>
      </div>
    </Panel>
  );
}
