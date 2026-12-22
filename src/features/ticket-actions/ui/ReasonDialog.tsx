import { useState } from 'react';
import { Dialog } from '@/shared/ui/Dialog';
import { Field } from '@/shared/ui/Field';
import type { Ticket } from '@/entities/ticket/model/ticket';
import {
  useCancelTicket,
  useRejectTicket,
  useReopenTicket,
} from '@/entities/ticket/api/ticket-actions';
import { REASON_COPY, type ReasonKey } from '../model/action-copy';
import { TicketLine } from '@/entities/ticket/ui/TicketLine';
import { useFinishAction } from '../model/use-finish-action';

interface ReasonDialogProps {
  ticket: Ticket;
  kind: ReasonKey;
  onClose: () => void;
}

/* Отказ, «Отмена» исполнителя, переоткрытие и отмена заявки: один диалог с полем причины */
export function ReasonDialog({ ticket, kind, onClose }: ReasonDialogProps) {
  const copy = REASON_COPY[kind];
  const finish = useFinishAction();
  const reject = useRejectTicket();
  const reopen = useReopenTicket();
  const cancel = useCancelTicket();
  const [text, setText] = useState('');

  const run = { reject, exec_cancel: reject, reopen, cancel }[kind];

  const submit = async () => {
    const reason = text.trim();
    if (!reason && copy.empty) throw new Error(copy.empty);
    const fresh = await run.mutateAsync({ id: ticket.id, reason });
    finish(copy.done, fresh);
  };

  return (
    <Dialog
      title={copy.title}
      ok={copy.ok}
      cancel={copy.cancel ?? 'Отмена'}
      danger={copy.danger}
      onSubmit={submit}
      onClose={onClose}
    >
      <TicketLine ticket={ticket} />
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
