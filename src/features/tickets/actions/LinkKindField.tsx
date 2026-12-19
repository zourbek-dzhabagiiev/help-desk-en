import { Field } from '@/components/Field';
import { LINK_KIND, type LinkKind } from '@/domain/constants/tickets';

interface LinkKindFieldProps {
  value: LinkKind;
  onChange: (kind: LinkKind) => void;
}

export function LinkKindField({ value, onChange }: LinkKindFieldProps) {
  return (
    <Field label="Тип связи">
      {control => (
        <select
          {...control}
          className="inp"
          value={value}
          onChange={e => onChange(e.target.value as LinkKind)}
        >
          {Object.entries(LINK_KIND).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
