import { can } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import { findUser, type UserDirectory } from '@/entities/user/model/directory';
import type { Refs } from '@/entities/ticket/model/refs';
import { columnsFor } from '../model/columns';
import { ListEmpty } from './ListEmpty';
import { Pager } from './Pager';
import { TicketsTable } from './TicketsTable';
import type { useExecMoves } from '@/features/ticket-actions/model/use-exec-moves';
import type { useTicketList } from '../model/use-ticket-list';

interface ListBodyProps {
  list: ReturnType<typeof useTicketList>;
  me: Me;
  refs: Refs;
  directory: UserDirectory;
  moves: ReturnType<typeof useExecMoves>;
  onReset: () => void;
}

/* Таблица с постраничной навигацией или пустое состояние */
export function ListBody({ list, me, refs, directory, moves, onReset }: ListBodyProps) {
  const { page, view } = list;
  if (!page.items.length) {
    return (
      <ListEmpty
        filtered={list.filtered}
        viewLabel={view.label}
        canCreate={can.create(me)}
        onReset={onReset}
      />
    );
  }
  return (
    <>
      <TicketsTable
        tickets={page.items}
        total={page.total}
        viewLabel={view.label}
        me={me}
        refs={refs}
        columns={columnsFor(me)}
        findUser={id => findUser(directory, id)}
        execBusy={moves.busy}
        onMove={moves.onMove}
      />
      <Pager page={page} params={list.params} />
    </>
  );
}
