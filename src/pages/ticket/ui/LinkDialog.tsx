import { useState } from 'react';
import { Dialog, Field, useToast } from '@/shared/ui';
import type { LinkKind } from '@/shared/config';
import { type Ticket, useLinkTicketByNumber } from '@/entities/ticket';
import { LinkKindField } from './LinkKindField';
import { ticketNumberQuery } from '../model/link-number';

export function LinkDialog({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const toast = useToast();
  const link = useLinkTicketByNumber();
  const [number, setNumber] = useState('');
  const [kind, setKind] = useState<LinkKind>('related');

  const submit = async () => {
    if (!number.trim()) throw new Error('Enter a ticket number');
    const found = await link.mutateAsync({
      id: ticket.id,
      number: ticketNumberQuery(number, new Date().getFullYear()),
      kind,
    });
    toast(`Link to ${found} added`);
  };

  return (
    <Dialog
      title="Link to another ticket"
      ok="Link"
      okIcon="link"
      cancel="Cancel"
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="Ticket number">
        {control => (
          <input
            {...control}
            className="inp num"
            placeholder="For example: 2026-00012"
            autoComplete="off"
            value={number}
            onChange={e => setNumber(e.target.value)}
          />
        )}
      </Field>
      <LinkKindField value={kind} onChange={setKind} />
    </Dialog>
  );
}
