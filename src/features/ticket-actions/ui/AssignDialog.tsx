import { useState } from 'react';
import { Dialog } from '@/shared/ui/Dialog';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { useTickets } from '@/entities/ticket/api/use-tickets';
import { useUsers } from '@/entities/user/api/use-users';
import { useAssignTicket } from '@/entities/ticket/api/ticket-actions';
import type { Refs } from '@/entities/ticket/model/refs';
import { placeOf } from '@/entities/ticket/lib/labels';
import { executorLoad } from '../model/executor-load';
import { ExecutorPick } from './ExecutorPick';
import { TicketLine } from '@/entities/ticket/ui/TicketLine';
import { useFinishAction } from '../model/use-finish-action';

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
