import { Field } from '@/shared/ui/Field';
import { PRIORITY, type Priority } from '@/shared/config/priority';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { Refs } from '@/entities/ticket/model/refs';
import { PlaceFields } from './PlaceFields';
import type { EditForm } from '../model/edit-form';

interface EditFieldsProps {
  ticket: Ticket;
  refs: Refs;
  form: EditForm;
  withPriority: boolean;
  onChange: (patch: Partial<EditForm>) => void;
}

const PRIORITIES = Object.entries(PRIORITY) as [Priority, (typeof PRIORITY)[Priority]][];

/* Поля формы изменения заявки */
export function EditFields({ ticket, refs, form, withPriority, onChange }: EditFieldsProps) {
  return (
    <div className="fgrid">
      <Field label="Тема" className="full">
        {c => (
          <input
            {...c}
            className="inp"
            maxLength={200}
            value={form.title}
            onChange={e => onChange({ title: e.target.value })}
          />
        )}
      </Field>
      <Field label="Описание" className="full">
        {c => (
          <textarea
            {...c}
            className="inp"
            rows={3}
            value={form.description}
            onChange={e => onChange({ description: e.target.value })}
          />
        )}
      </Field>
      {withPriority && (
        <Field label="Срочность">
          {c => (
            <select
              {...c}
              className="inp"
              value={form.priority}
              onChange={e => onChange({ priority: e.target.value as Priority })}
            >
              {PRIORITIES.map(([key, p]) => (
                <option key={key} value={key}>
                  {p.l} — реакция {p.sla[0]} ч, выполнение {p.sla[1]} ч
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      <PlaceFields ticket={ticket} refs={refs} form={form} onChange={onChange} />
    </div>
  );
}
