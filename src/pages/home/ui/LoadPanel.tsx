import { Avatar } from '@/shared/ui/Avatar';
import { Panel } from '@/shared/ui/Panel';
import { plural } from '@/shared/lib/format/format';
import type { ExecutorLoad } from '@/features/ticket-actions/model/executor-load';
import { loadTone, loadWidth } from '../model/overview';

function LoadBar({ row, max }: { row: ExecutorLoad; max: number }) {
  const tone = loadTone(row);
  return (
    <div className="bar">
      <span className="who">
        <Avatar name={row.user.name} />
        <b>{row.user.name}</b>
      </span>
      <span className="num muted">
        {row.prog} в работе, {row.wait} {plural(row.wait, 'ждёт', 'ждут', 'ждут')}
        {row.over > 0 && (
          <>
            , <span className="text-danger">{row.over} просроч.</span>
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
    <Panel title="Исполнители сейчас">
      <div className="pb bars pt-4">
        {load.map(row => (
          <LoadBar key={row.user.id} row={row} max={max} />
        ))}
        <p className="hint">Исполнители отсортированы по загрузке: первым — самый свободный.</p>
      </div>
    </Panel>
  );
}
