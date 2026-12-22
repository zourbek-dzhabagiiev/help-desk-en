import { Link } from 'react-router-dom';
import { CategoryBadge } from '@/entities/ticket/ui/CategoryBadge';
import { PriorityChip } from '@/entities/ticket/ui/PriorityChip';
import { StatusChip } from '@/entities/ticket/ui/StatusChip';
import { isExecutor } from '@/entities/user/model/roles';
import { when } from '@/shared/lib/format/format';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { Refs } from '@/entities/ticket/model/refs';
import type { ListColumns } from '../model/columns';
import { DueCell } from '@/entities/ticket/ui/DueCell';
import { ExecSteps } from '@/features/ticket-actions/ui/ExecSteps';
import { categoryName, placeOf } from '@/entities/ticket/lib/labels';
import type { ExecMove } from '@/shared/config/tickets';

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
        <td className="hide-m">
          {t.assignee ? assigneeName : <span className="muted">Не назначен</span>}
        </td>
      )}
      <td className="hide-m nmb">{when(t.created_at)}</td>
    </tr>
  );
}
