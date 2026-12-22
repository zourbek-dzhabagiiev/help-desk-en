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

/* На телефоне тот же <table> показывается карточками (класс cards в desk.css) */
export function TicketsTable(props: TicketsTableProps) {
  const { tickets, total, viewLabel, columns, findUser, ...rowProps } = props;
  return (
    <div className="tblw">
      <table className="tbl cards">
        <caption className="sr-only">
          {viewLabel}: {total} {plural(total, 'заявка', 'заявки', 'заявок')}
        </caption>
        <thead>
          <tr>
            <th scope="col" className="hide-m">
              Номер
            </th>
            <th scope="col">Заявка</th>
            <th scope="col">Статус</th>
            {columns.priority && (
              <th scope="col" className="hide-m">
                Приоритет
              </th>
            )}
            {columns.due && <th scope="col">Срок</th>}
            {columns.assignee && (
              <th scope="col" className="hide-m">
                Исполнитель
              </th>
            )}
            <th scope="col" className="hide-m">
              Создана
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
