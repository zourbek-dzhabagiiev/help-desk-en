import type { Refs } from '@/entities/ticket/model/refs';
import { CategoryStep } from './CategoryStep';
import { DescriptionStep } from './DescriptionStep';
import type { NewDraft } from '../model/draft';
import { FilesField } from './FilesField';
import { PlaceStep } from './PlaceStep';
import type { StepId } from '../model/steps';
import { UrgencyStep } from './UrgencyStep';
import type { useNewFiles } from '../model/use-new-files';
import type { FormErrors } from '../model/validate';

export interface StepBodyProps {
  step: StepId;
  draft: NewDraft;
  refs: Refs;
  errors: FormErrors;
  files: ReturnType<typeof useNewFiles>;
  sending: boolean;
  onChange: (patch: Partial<NewDraft>) => void;
}

/* Содержимое шага формы по его идентификатору */
export function StepBody({ step, draft, refs, errors, files, sending, onChange }: StepBodyProps) {
  switch (step) {
    case 'category':
      return (
        <CategoryStep
          draft={draft}
          categories={refs.categories}
          error={errors.category}
          onChange={onChange}
        />
      );
    case 'place':
      return (
        <PlaceStep draft={draft} locations={refs.locations} errors={errors} onChange={onChange} />
      );
    case 'description':
      return (
        <>
          <DescriptionStep
            draft={draft}
            categories={refs.categories}
            errors={errors}
            onChange={onChange}
          />
          <FilesField
            files={files.files}
            problems={files.problems}
            disabled={sending}
            onAdd={files.add}
            onRemove={files.remove}
          />
        </>
      );
    case 'urgency':
      return <UrgencyStep value={draft.prio} onChange={prio => onChange({ prio })} />;
  }
}
