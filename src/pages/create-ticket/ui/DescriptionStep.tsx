import { Field } from '@/shared/ui/Field';
import { findCategory } from '@/entities/ticket/model/categories';
import type { Category } from '@/entities/ticket/model/ticket';
import type { NewDraft } from '../model/draft';
import type { FormErrors } from '../model/validate';

interface DescriptionStepProps {
  draft: NewDraft;
  categories: readonly Category[];
  errors: FormErrors;
  onChange: (patch: Partial<NewDraft>) => void;
}

/* Тема и описание. Пустая тема подставится из категории, поэтому подсказка — её название. */
export function DescriptionStep({ draft, categories, errors, onChange }: DescriptionStepProps) {
  const hint =
    draft.cat === null
      ? 'Например: капает кран на кухне'
      : findCategory(categories, draft.cat).name;
  return (
    <>
      <Field label="Коротко, что не так" error={errors.title}>
        {c => (
          <input
            {...c}
            data-field="title"
            className="inp"
            maxLength={120}
            value={draft.title}
            placeholder={hint}
            onChange={e => onChange({ title: e.target.value })}
          />
        )}
      </Field>
      <Field label="Подробности" error={errors.description}>
        {c => (
          <textarea
            {...c}
            data-field="description"
            className="inp"
            rows={3}
            maxLength={2000}
            value={draft.desc}
            placeholder="Когда началось, что уже пробовали, как попасть в помещение"
            onChange={e => onChange({ desc: e.target.value })}
          />
        )}
      </Field>
    </>
  );
}
