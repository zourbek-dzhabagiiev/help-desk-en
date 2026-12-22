import { Field } from '@/shared/ui/Field';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { Refs } from '@/entities/ticket/model/refs';
import { categoryGroups, locationGroups } from '../model/edit-options';
import type { EditForm } from '../model/edit-form';

interface PlaceFieldsProps {
  ticket: Ticket;
  refs: Refs;
  form: EditForm;
  onChange: (patch: Partial<EditForm>) => void;
}

function CategoryField({ ticket, refs, form, onChange }: PlaceFieldsProps) {
  return (
    <Field label="Категория">
      {c => (
        <select
          {...c}
          className="inp"
          value={form.category}
          onChange={e => onChange({ category: Number(e.target.value) })}
        >
          <option value={-1}>Другое (без категории)</option>
          {categoryGroups(refs.categories, ticket).map(({ root, children }) => (
            <optgroup key={root.id} label={root.name}>
              <option value={root.id}>{root.name} — в целом</option>
              {children.map(child => (
                <option key={child.id} value={child.id}>
                  {child.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      )}
    </Field>
  );
}

function LocationField({ ticket, refs, form, onChange }: PlaceFieldsProps) {
  return (
    <Field label="Помещение">
      {c => (
        <select
          {...c}
          className="inp"
          value={form.location}
          onChange={e => onChange({ location: Number(e.target.value) })}
        >
          {locationGroups(refs.locations, ticket).map(group => (
            <optgroup key={group.building} label={group.label}>
              {group.items.map(l => (
                <option key={l.id} value={l.id}>
                  {l.name}, {l.floor} этаж
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      )}
    </Field>
  );
}

/* Категория, помещение и уточнение места */
export function PlaceFields(props: PlaceFieldsProps) {
  const { form, onChange } = props;
  return (
    <>
      <CategoryField {...props} />
      <LocationField {...props} />
      <Field label="Уточнение места">
        {c => (
          <input
            {...c}
            className="inp"
            maxLength={255}
            value={form.location_detail}
            onChange={e => onChange({ location_detail: e.target.value })}
          />
        )}
      </Field>
    </>
  );
}
