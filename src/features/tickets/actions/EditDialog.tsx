import { useState } from 'react';
import { Dialog } from '@/shared/ui/Dialog';
import { Icon } from '@/shared/ui/Icon';
import { can } from '@/domain/permissions';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/domain/types';
import { useEditTicket } from '@/state/mutations/ticket-actions';
import type { Refs } from '@/state/queries/refs-data';
import { editFormOf, editPatch, editProblem, type EditForm } from './edit-form';
import { EditFields } from './EditFields';
import { useFinishAction } from './use-finish-action';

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
