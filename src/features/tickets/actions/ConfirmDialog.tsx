import { useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { Field } from '@/components/Field';
import { StarRating } from './StarRating';
import { Icon } from '@/components/Icon';
import type { Ticket } from '@/domain/types';
import { useConfirmTicket } from '@/state/mutations/ticket-actions';
import { TicketLine } from './TicketLine';
import { useFinishAction } from './use-finish-action';

export function ConfirmDialog({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const finish = useFinishAction();
  const confirm = useConfirmTicket();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const submit = async () => {
    if (!rating) throw new Error('Поставьте оценку от 1 до 5');
    const fresh = await confirm.mutateAsync({ id: ticket.id, rating, comment: comment.trim() });
    finish('Спасибо за оценку! Заявка закрыта', fresh);
  };

  return (
    <Dialog
      title="Принять работу"
      ok="Закрыть заявку"
      okIcon="star"
      cancel="Отмена"
      onSubmit={submit}
      onClose={onClose}
    >
      <TicketLine ticket={ticket} />
      {ticket.resolution && (
        <div className="note ok">
          <Icon name="circle-check" />
          <span>
            <b>Что сделано.</b> {ticket.resolution}
          </span>
        </div>
      )}
      <StarRating value={rating} onChange={setRating} />
      <Field label="Комментарий — по желанию">
        {control => (
          <textarea
            {...control}
            className="inp"
            rows={2}
            maxLength={1000}
            placeholder="Что понравилось или что улучшить"
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        )}
      </Field>
      {ticket.reopen_count < 1 && (
        <p className="hint">Если проблема осталась, закройте окно и нажмите «Переоткрыть».</p>
      )}
    </Dialog>
  );
}
