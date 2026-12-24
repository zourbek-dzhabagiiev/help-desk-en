import { Link } from 'react-router-dom';
import {
  CategoryBadge,
  PriorityChip,
  StatusChip,
  type Ticket,
  type Refs,
  DueCell,
  categoryName,
  placeOf,
} from '@/entities/ticket';
import { isExecutor } from '@/entities/user';
import { when } from '@/shared/lib/format';
import type { Me } from '@/shared/auth';
import type { ListColumns } from '../model/columns';
import { ExecSteps } from '@/features/ticket-actions';
import type { ExecMove } from '@/shared/config';

interface TicketRowProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
  columns: ListColumns;
  assigneeName: string | undefined;
  execBusy: boolean;
  onMove: (ticket: Ticket, move: ExecMove) => void;
}

export function TicketRow(props: TicketRowProps) {
  const { ticket: t, me, refs, columns, assigneeName, execBusy, onMove } = props;
  return (
    <tr>
      <td className="nmb hide-m">{t.number}</td>
      <td className="c-main">
        <Link className="tl" to={`/t/${t.id}`}>
          <CategoryBadge categories={refs.categories} id={t.category} />
          <span className="tl-t">
            <b>{t.title}</b>
            <span>
              {placeOf(t, refs.locations)} · {categoryName(t, refs.categories)}
            </span>
          </span>
        </Link>
      </td>
      <td>
        {isExecutor(me) ? (
          <ExecSteps ticket={t} me={me} busy={execBusy} onMove={onMove} />
        ) : (
          <StatusChip status={t.status} />
        )}
      </td>
      {columns.priority && (
        <td className="hide-m">
          <PriorityChip priority={t.priority} />
        </td>
      )}
      {columns.due && (
        <td className="c-due">
          <DueCell ticket={t} />
        </td>
      )}
      {columns.assignee && (
        <td className="hide-m c-who">
          {t.assignee ? assigneeName : <span className="muted">Unassigned</span>}
        </td>
      )}
      <td className="hide-m nmb c-created">{when(t.created_at)}</td>
    </tr>
  );
}
