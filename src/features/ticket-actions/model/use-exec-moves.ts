import { useState } from 'react';
import { dialogErrorText } from '@/shared/ui/dialog-error';
import { useToast } from '@/shared/ui/toast-context';
import type { ExecMove } from '@/shared/config/tickets';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { useStartTicket } from '@/entities/ticket/api/ticket-actions';
import type { PendingMove } from '../ui/ExecMoveDialog';

/* «В работе» выполняется сразу, «Готово» и «Отмена» сначала открывают диалог */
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
        onSuccess: () => toast('Заявка в работе'),
        onError: error => {
          const text = dialogErrorText(error);
          if (text) toast(text);
        },
      },
    );
  };

  return { onMove, busy: start.isPending, pending, closeDialog: () => setPending(null) };
}
