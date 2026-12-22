import { useState } from 'react';
import { Dialog } from '@/shared/ui/Dialog';
import { Icon } from '@/shared/ui/Icon';
import { can } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { useEditTicket } from '@/entities/ticket/api/ticket-actions';
import type { Refs } from '@/entities/ticket/model/refs';
import { editFormOf, editPatch, editProblem, type EditForm } from '../model/edit-form';
import { EditFields } from './EditFields';
import { useFinishAction } from '@/features/ticket-actions/model/use-finish-action';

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
