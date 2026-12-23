import { useState } from 'react';
import { dialogErrorText, useToast } from '@/shared/ui';
import type { ExecMove } from '@/shared/config';
import { type Ticket, useStartTicket } from '@/entities/ticket';
import type { PendingMove } from '../ui/ExecMoveDialog';

/* “In progress” applies right away, “Done” and “Cancel” open a dialog first */
export function useExecMoves() {
  const toast = useToast();
  const start = useStartTicket();
  const [pending, setPending] = useState<PendingMove | null>(null);

  const onMove = (ticket: Ticket, move: ExecMove) => {
    if (move !== 'start') {
      setPending({ ticket, move });
      return;
    }
    start.mutate(
      { id: ticket.id },
      {
        onSuccess: () => toast('Ticket is in progress'),
        onError: error => {
          const text = dialogErrorText(error);
          if (text) toast(text);
        },
      },
    );
  };

  return { onMove, busy: start.isPending, pending, closeDialog: () => setPending(null) };
}
