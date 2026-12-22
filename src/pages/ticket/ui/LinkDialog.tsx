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
    if (!number.trim()) throw new Error('Введите номер заявки');
    const found = await link.mutateAsync({
      id: ticket.id,
      number: ticketNumberQuery(number, new Date().getFullYear()),
      kind,
    });
    toast(`Связь с ${found} добавлена`);
  };

  return (
    <Dialog
      title="Связать с другой заявкой"
      ok="Связать"
      okIcon="link"
      cancel="Отмена"
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="Номер заявки">
        {control => (
          <input
            {...control}
            className="inp num"
            placeholder="Например: 2026-00012"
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
