import { Link } from 'react-router-dom';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon } from '@/components/Icon';
import { PriorityChip } from '@/components/PriorityChip';
import { StatusChip } from '@/components/StatusChip';
import { isExecutor } from '@/domain/permissions';
import { when } from '@/domain/format';
import type { Me, Ticket } from '@/domain/types';
import type { Refs } from '@/state/queries/refs-data';
import type { ListColumns } from './columns';
import { dueView } from './due';
import { ExecSteps } from '../exec/ExecSteps';
import { categoryName, placeOf } from './filter';
import type { ExecMove } from '@/domain/constants/tickets';

interface TicketRowProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
  columns: ListColumns;
  assigneeName: string | undefined;
  execBusy: boolean;
  onMove: (ticket: Ticket, move: ExecMove) => void;
}

function DueCell({ ticket }: { ticket: Ticket }) {
  const { tone, icon, text } = dueView(ticket);
  return (
    <span className={`due ${tone}`}>
      <Icon name={icon} size="s" />
      <span>{text}</span>
    </span>
  );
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
