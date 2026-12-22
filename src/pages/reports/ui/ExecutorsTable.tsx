import { Avatar } from '@/shared/ui/Avatar';
import { Panel } from '@/shared/ui/Panel';
import type { ReportExecutorRow } from '@/shared/api/reports-model';
import { decimalText } from '../model/format';

const COLUMNS = ['Назначено', 'В работе', 'Закрыто', 'Просрочено', 'Оценка'] as const;

function ExecutorRow({ row }: { row: ReportExecutorRow }) {
  const cells = [row.assigned, row.in_progress, row.closed] as const;
  return (
    <tr>
      <td className="c-main">
        <span className="who">
          <Avatar name={row.full_name ?? undefined} />
          {row.full_name || row.email}
        </span>
      </td>
      {cells.map((n, i) => (
        <td key={COLUMNS[i]} className="r num" data-l={COLUMNS[i]}>
          {n}
        </td>
      ))}
      <td className="r num" data-l="Просрочено">
        {row.overdue ? <span className="text-danger">{row.overdue}</span> : 0}
      </td>
      <td className="r num" data-l="Оценка">
        {decimalText(row.avg_rating)}
      </td>
    </tr>
  );
}

export function ExecutorsTable({ rows }: { rows: readonly ReportExecutorRow[] }) {
  return (
    <Panel title="Исполнители">
      <div className="tblw">
        <table className="tbl cards">
          <thead>
            <tr>
              <th scope="col">Исполнитель</th>
              {COLUMNS.map(c => (
                <th key={c} scope="col" className="r">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <ExecutorRow key={row.email} row={row} />
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
