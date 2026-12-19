import { useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { Field } from '@/components/Field';
import { useToast } from '@/components/toast-context';
import type { Ticket } from '@/domain/types';
import { useCompleteTicket, useRejectTicket } from '@/state/mutations/ticket-actions';
import { EXEC_DIALOGS, type DialogMove } from './exec-copy';

export interface PendingMove {
  ticket: Ticket;
  move: DialogMove;
}

interface ExecMoveDialogProps extends PendingMove {
  onClose: () => void;
}

/* «Готово» просит комментарий, «Отмена» — причину. Ошибку бросаем: Dialog покажет её под формой */
export function ExecMoveDialog({ ticket, move, onClose }: ExecMoveDialogProps) {
  const copy = EXEC_DIALOGS[move];
  const toast = useToast();
  const complete = useCompleteTicket();
  const reject = useRejectTicket();
  const [text, setText] = useState('');

  const submit = async () => {
    const value = text.trim();
    if (!value) throw new Error(copy.empty);
    if (move === 'complete') {
      const { failed } = await complete.mutateAsync({ id: ticket.id, resolution: value });
      if (failed.length) toast(`Работы отмечены, но не все фото загрузились: ${failed.join(' ')}`);
    } else {
      await reject.mutateAsync({ id: ticket.id, reason: value });
    }
    toast(copy.done);
  };

  return (
    <Dialog
      title={copy.title}
      ok={copy.ok}
      okIcon={copy.okIcon}
      cancel={copy.cancel}
      danger={copy.danger}
      onSubmit={submit}
      onClose={onClose}
    >
      <p className="small">
        {ticket.number}: {ticket.title}
      </p>
      <Field label={copy.label} hint={copy.hint}>
        {control => (
          <textarea
            {...control}
            className="inp"
            rows={3}
            maxLength={copy.maxLength}
            placeholder={copy.placeholder}
            value={text}
            onChange={e => setText(e.target.value)}
          />
        )}
      </Field>
    </Dialog>
  );
}
