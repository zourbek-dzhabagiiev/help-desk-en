import { Field } from '@/shared/ui/Field';
import type { FieldSpec } from '../model/filter-fields';

interface FilterSelectProps extends FieldSpec {
  onChange: (name: string, value: string) => void;
}

export function FilterSelect({ name, label, value, options, onChange }: FilterSelectProps) {
  return (
    <Field label={label}>
      {control => (
        <select
          {...control}
          className="inp"
          name={name}
          value={value}
          onChange={e => onChange(name, e.target.value)}
        >
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
