import { useState } from 'react';
import { Dialog, Icon } from '@/shared/ui';
import { can } from '@/entities/user';
import type { Me } from '@/shared/auth';
import { type Ticket, useEditTicket, type Refs } from '@/entities/ticket';
import { editFormOf, editPatch, editProblem, type EditForm } from '../model/edit-form';
import { EditFields } from './EditFields';
import { useFinishAction } from '@/features/ticket-actions';

interface EditDialogProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
  onClose: () => void;
}

export function EditDialog({ ticket, me, refs, onClose }: EditDialogProps) {
  const finish = useFinishAction();
  const edit = useEditTicket();
  const [form, setForm] = useState<EditForm>(() => editFormOf(ticket));
  const withPriority = can.priority(me);

  const submit = async () => {
    const problem = editProblem(form);
    if (problem) throw new Error(problem);
    const patch = editPatch(ticket, form, withPriority);
    if (Object.keys(patch).length === 0) return;
    finish('Изменения сохранены', await edit.mutateAsync({ id: ticket.id, patch }));
  };

  return (
    <Dialog
      title="Изменить заявку"
      ok="Сохранить"
      cancel="Отмена"
      wide
      onSubmit={submit}
      onClose={onClose}
    >
      <EditFields
        ticket={ticket}
        refs={refs}
        form={form}
        withPriority={withPriority}
        onChange={patch => setForm(prev => ({ ...prev, ...patch }))}
      />
      <p className="hint">
        <Icon name="info" size="s" /> Смена срочности или категории пересчитает сроки. Все изменения
        попадут в журнал.
      </p>
    </Dialog>
  );
}
