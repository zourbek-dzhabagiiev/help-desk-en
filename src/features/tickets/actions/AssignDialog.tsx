import { useState } from 'react';
import { Dialog } from '@/components/Dialog';
import type { Ticket } from '@/domain/types';
import { useTickets } from '@/state/queries/tickets';
import { useUsers } from '@/state/queries/users';
import { useAssignTicket } from '@/state/mutations/ticket-actions';
import type { Refs } from '@/state/queries/refs-data';
import { placeOf } from '../list/filter';
import { executorLoad } from './executor-load';
import { ExecutorPick } from './ExecutorPick';
import { TicketLine } from './TicketLine';
import { useFinishAction } from './use-finish-action';

interface AssignDialogProps {
  ticket: Ticket;
  refs: Refs;
  onClose: () => void;
}

export function AssignDialog({ ticket, refs, onClose }: AssignDialogProps) {
  const finish = useFinishAction();
  const assign = useAssignTicket();
  const users = useUsers();
  const tickets = useTickets();
  const [picked, setPicked] = useState<string>('');

  const rows = executorLoad(users.data ?? [], tickets.data ?? []);

  const submit = async () => {
    const row = rows.find(r => String(r.user.id) === picked);
    if (!row) throw new Error('Выберите исполнителя');
    const fresh = await assign.mutateAsync({ id: ticket.id, assigneeId: row.user.id });
    finish(`Исполнитель назначен: ${row.user.name}`, fresh);
  };

  return (
    <Dialog
      title={ticket.assignee ? 'Переназначить исполнителя' : 'Назначить исполнителя'}
      ok="Назначить"
      okIcon="user-plus"
      cancel="Отмена"
      wide
      onSubmit={submit}
      onClose={onClose}
    >
      <TicketLine ticket={ticket} extra={placeOf(ticket, refs.locations)} />
      {users.isError && <p className="err">Не удалось загрузить исполнителей.</p>}
      {users.isPending && <p className="small muted">Загружаем исполнителей…</p>}
      {users.data && rows.length === 0 && (
        <p className="small muted">
          Нет активных исполнителей. Выдайте роль «Исполнитель» в разделе «Пользователи».
        </p>
      )}
      {rows.length > 0 && (
        <ExecutorPick rows={rows} current={ticket.assignee} picked={picked} onPick={setPicked} />
      )}
    </Dialog>
  );
}
