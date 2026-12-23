import { Field } from '@/shared/ui';
import { findCategory, type Category } from '@/entities/ticket';
import type { NewDraft } from '../model/draft';
import type { FormErrors } from '../model/validate';

interface DescriptionStepProps {
  draft: NewDraft;
  categories: readonly Category[];
  errors: FormErrors;
  onChange: (patch: Partial<NewDraft>) => void;
}

/* Subject and description. An empty subject is filled from the category, so the placeholder is its name. */
export function DescriptionStep({ draft, categories, errors, onChange }: DescriptionStepProps) {
  const hint =
    draft.cat === null
      ? 'For example: the kitchen tap is dripping'
      : findCategory(categories, draft.cat).name;
  return (
    <>
      <Field label="In short, what’s wrong" error={errors.title}>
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
      <Field label="Details" error={errors.description}>
        {c => (
          <textarea
            {...c}
            data-field="description"
            className="inp"
            rows={3}
            maxLength={2000}
            value={draft.desc}
            placeholder="When it started, what you’ve tried, how to get into the room"
            onChange={e => onChange({ desc: e.target.value })}
          />
        )}
      </Field>
    </>
  );
}
