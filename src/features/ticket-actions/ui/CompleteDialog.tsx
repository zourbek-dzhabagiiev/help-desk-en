import { useState } from 'react';
import { Dialog } from '@/shared/ui/Dialog';
import { Field } from '@/shared/ui/Field';
import { useToast } from '@/shared/ui/toast-context';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { useCompleteTicket } from '@/entities/ticket/api/ticket-actions';
import { AfterPhotos } from './AfterPhotos';
import { TicketLine } from '@/entities/ticket/ui/TicketLine';
import { useAfterPhotos } from '../model/use-after-photos';
import { useFinishAction } from '../model/use-finish-action';

interface CompleteDialogProps {
  ticket: Ticket;
  /* Исполнитель отмечает «Готово», администратор — «Завершить работы» */
  byExecutor: boolean;
  onClose: () => void;
}

const EMPTY = 'Опишите, что сделано — заявитель увидит это при приёмке';

export function CompleteDialog({ ticket, byExecutor, onClose }: CompleteDialogProps) {
  const toast = useToast();
  const finish = useFinishAction();
  const complete = useCompleteTicket();
  const photos = useAfterPhotos(ticket.attachments.length);
  const [text, setText] = useState('');

  const submit = async () => {
    const resolution = text.trim();
    if (!resolution) throw new Error(EMPTY);
    const { ticket: fresh, failed } = await complete.mutateAsync({
      id: ticket.id,
      resolution,
      files: photos.picked.map(({ file }) => ({ file, name: file.name })),
    });
    if (failed.length) {
      toast(`Работы отмечены, но не все фото загрузились: ${failed.join(' ')}`);
      return;
    }
    finish(byExecutor ? 'Готово! Ждём подтверждения заявителя' : 'Работы завершены', fresh);
  };

  return (
    <Dialog
      title={byExecutor ? 'Готово' : 'Завершить работы'}
      ok={byExecutor ? 'Отметить «Готово»' : 'Завершить'}
      okIcon="check"
      cancel="Отмена"
      onSubmit={submit}
      onClose={onClose}
    >
      <TicketLine ticket={ticket} />
      <Field label={byExecutor ? 'Комментарий: что сделано' : 'Что сделано'}>
        {control => (
          <textarea
            {...control}
            className="inp"
            rows={3}
            maxLength={2000}
            placeholder="Например: заменил картридж смесителя, протечки нет"
            value={text}
            onChange={e => setText(e.target.value)}
          />
        )}
      </Field>
      <AfterPhotos picked={photos.picked} problems={photos.problems} onPick={photos.pick} />
    </Dialog>
  );
}
