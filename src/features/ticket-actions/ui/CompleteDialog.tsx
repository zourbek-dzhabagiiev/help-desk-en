import { useState } from 'react';
import { Dialog, Field, useToast } from '@/shared/ui';
import { type Ticket, useCompleteTicket, TicketLine } from '@/entities/ticket';
import { AfterPhotos } from './AfterPhotos';
import { useAfterPhotos } from '../model/use-after-photos';
import { useFinishAction } from '../model/use-finish-action';

interface CompleteDialogProps {
  ticket: Ticket;
  /* A technician marks the ticket “Done”, an administrator uses “Complete work” */
  byExecutor: boolean;
  onClose: () => void;
}

const EMPTY = 'Describe the work done so the requester can review it';
const AWAITING = 'Done! Waiting for the requester to accept the work';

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
      toast(`Work is marked as done, but some photos didn’t upload: ${failed.join(' ')}`);
      return;
    }
    finish(byExecutor ? AWAITING : 'Work completed', fresh);
  };

  return (
    <Dialog
      title={byExecutor ? 'Done' : 'Complete work'}
      ok={byExecutor ? 'Mark as done' : 'Complete'}
      okIcon="check"
      cancel="Cancel"
      onSubmit={submit}
      onClose={onClose}
    >
      <TicketLine ticket={ticket} />
      <Field label={byExecutor ? 'Comment: what was done' : 'Work done'}>
        {control => (
          <textarea
            {...control}
            className="inp"
            rows={3}
            maxLength={2000}
            placeholder="For example: replaced the faucet cartridge, no more leaks"
            value={text}
            onChange={e => setText(e.target.value)}
          />
        )}
      </Field>
      <AfterPhotos picked={photos.picked} problems={photos.problems} onPick={photos.pick} />
    </Dialog>
  );
}
