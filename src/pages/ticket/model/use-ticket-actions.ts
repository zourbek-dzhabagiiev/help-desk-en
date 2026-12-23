import { useState } from 'react';
import { useToast, useFailToast } from '@/shared/ui';
import type { ActionKey } from '@/shared/config';
import { type Ticket, useStartTicket } from '@/entities/ticket';

export interface TicketActionsControl {
  run: (key: ActionKey) => void;
  /* An action without a dialog that is running right now */
  busyKey: ActionKey | null;
  dialog: ActionKey | null;
  closeDialog: () => void;
}

/* “Start work” runs right away, other actions open a dialog */
export function useTicketActions(ticket: Ticket): TicketActionsControl {
  const toast = useToast();
  const failToast = useFailToast();
  const start = useStartTicket();
  const [dialog, setDialog] = useState<ActionKey | null>(null);

  const run = (key: ActionKey) => {
    if (key !== 'start') {
      setDialog(key);
      return;
    }
    start.mutate(
      { id: ticket.id },
      { onSuccess: () => toast('Ticket is in progress'), onError: failToast },
    );
  };

  return {
    run,
    busyKey: start.isPending ? 'start' : null,
    dialog,
    closeDialog: () => setDialog(null),
  };
}
