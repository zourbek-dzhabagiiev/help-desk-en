import { Avatar } from '@/components/Avatar';
import { Panel } from '@/components/Panel';
import { plural } from '@/domain/format';
import type { ExecutorLoad } from '../tickets/actions/executor-load';
import { loadTone, loadWidth } from './overview';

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
            , <span style={{ color: 'var(--danger)' }}>{row.over} просроч.</span>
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
      <div className="pb bars" style={{ paddingTop: 4 }}>
        {load.map(row => (
          <LoadBar key={row.user.id} row={row} max={max} />
        ))}
        <p className="hint">Исполнители отсортированы по загрузке: первым — самый свободный.</p>
      </div>
    </Panel>
  );
}
