import { useState } from 'react';
import { Dialog, Field, Icon } from '@/shared/ui';
import { StarRating } from './StarRating';
import { type Ticket, useConfirmTicket, TicketLine } from '@/entities/ticket';
import { useFinishAction } from '@/features/ticket-actions';

export function ConfirmDialog({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const finish = useFinishAction();
  const confirm = useConfirmTicket();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const submit = async () => {
    if (!rating) throw new Error('Rate from 1 to 5');
    const fresh = await confirm.mutateAsync({ id: ticket.id, rating, comment: comment.trim() });
    finish('Thanks for rating! The ticket is closed', fresh);
  };

  return (
    <Dialog
      title="Accept work"
      ok="Close ticket"
      okIcon="star"
      cancel="Cancel"
      onSubmit={submit}
      onClose={onClose}
    >
      <TicketLine ticket={ticket} />
      {ticket.resolution && (
        <div className="note ok">
          <Icon name="circle-check" />
          <span>
            <b>Work done.</b> {ticket.resolution}
          </span>
        </div>
      )}
      <StarRating value={rating} onChange={setRating} />
      <Field label="Comment (optional)">
        {control => (
          <textarea
            {...control}
            className="inp"
            rows={2}
            maxLength={1000}
            placeholder="What went well or what could be better"
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        )}
      </Field>
      {ticket.reopen_count < 1 && (
        <p className="hint">Problem still there? Close this window and select “Reopen”.</p>
      )}
    </Dialog>
  );
}
