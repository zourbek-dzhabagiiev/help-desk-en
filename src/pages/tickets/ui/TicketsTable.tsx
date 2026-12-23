import type { ExecMove } from '@/shared/config';
import { plural } from '@/shared/lib/format';
import type { Me, User } from '@/shared/auth';
import type { Ticket, Refs } from '@/entities/ticket';
import type { ListColumns } from '../model/columns';
import { TicketRow } from './TicketRow';

interface TicketsTableProps {
  tickets: readonly Ticket[];
  total: number;
  viewLabel: string;
  me: Me;
  refs: Refs;
  columns: ListColumns;
  findUser: (id: Ticket['assignee']) => User | undefined;
  execBusy: boolean;
  onMove: (ticket: Ticket, move: ExecMove) => void;
}

/* On a phone the same <table> is shown as cards (the cards class in desk.css) */
export function TicketsTable(props: TicketsTableProps) {
  const { tickets, total, viewLabel, columns, findUser, ...rowProps } = props;
  return (
    <div className="tblw">
      <table className="tbl cards">
        <caption className="sr-only">
          {viewLabel}: {total} {plural(total, 'ticket', 'tickets', 'tickets')}
        </caption>
        <thead>
          <tr>
            <th scope="col" className="hide-m">
              Number
            </th>
            <th scope="col">Ticket</th>
            <th scope="col">Status</th>
            {columns.priority && (
              <th scope="col" className="hide-m">
                Priority
              </th>
            )}
            {columns.due && <th scope="col">Due</th>}
            {columns.assignee && (
              <th scope="col" className="hide-m">
                Technician
              </th>
            )}
            <th scope="col" className="hide-m">
              Created
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map(t => (
            <TicketRow
              key={t.id}
              ticket={t}
              columns={columns}
              assigneeName={findUser(t.assignee)?.name}
              {...rowProps}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
