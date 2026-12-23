import { useState } from 'react';
import { Dialog } from '@/shared/ui';
import {
  type Ticket,
  useTickets,
  useAssignTicket,
  type Refs,
  placeOf,
  TicketLine,
} from '@/entities/ticket';
import { useUsers } from '@/entities/user';
import { executorLoad } from '../model/executor-load';
import { ExecutorPick } from './ExecutorPick';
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
    if (!row) throw new Error('Select a technician');
    const fresh = await assign.mutateAsync({ id: ticket.id, assigneeId: row.user.id });
    finish(`Technician assigned: ${row.user.name}`, fresh);
  };

  return (
    <Dialog
      title={ticket.assignee ? 'Reassign technician' : 'Assign technician'}
      ok="Assign"
      okIcon="user-plus"
      cancel="Cancel"
      wide
      onSubmit={submit}
      onClose={onClose}
    >
      <TicketLine ticket={ticket} extra={placeOf(ticket, refs.locations)} />
      {users.isError && <p className="err">Couldn’t load technicians.</p>}
      {users.isPending && <p className="small muted">Loading technicians…</p>}
      {users.data && rows.length === 0 && (
        <p className="small muted">
          No active technicians. Give someone the “Technician” role in “Users”.
        </p>
      )}
      {rows.length > 0 && (
        <ExecutorPick rows={rows} current={ticket.assignee} picked={picked} onPick={setPicked} />
      )}
    </Dialog>
  );
}
