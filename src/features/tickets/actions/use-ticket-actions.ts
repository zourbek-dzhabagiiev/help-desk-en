import { useState } from 'react';
import { useToast } from '@/components/toast-context';
import { useFailToast } from '@/components/use-fail-toast';
import type { ActionKey } from '@/domain/constants/tickets';
import type { Ticket } from '@/domain/types';
import { useStartTicket } from '@/state/mutations/ticket-actions';

export interface TicketActionsControl {
  run: (key: ActionKey) => void;
  /* Действие без диалога, которое выполняется прямо сейчас */
  busyKey: ActionKey | null;
  dialog: ActionKey | null;
  closeDialog: () => void;
}

/* «Взять в работу» выполняется сразу, остальные действия открывают диалог */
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
      { onSuccess: () => toast('Заявка в работе'), onError: failToast },
    );
  };

  return {
    run,
    busyKey: start.isPending ? 'start' : null,
    dialog,
    closeDialog: () => setDialog(null),
  };
}
