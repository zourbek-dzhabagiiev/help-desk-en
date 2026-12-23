import { findCategory, type Category } from '@/entities/ticket';
import type { NewDraft } from './draft';
import { selectedRoot } from './place';
import { validate, type FormErrors } from './validate';

export interface Checked {
  errors: FormErrors;
  categoryName: string;
}

/* Checks the whole draft: builds the input for validate from form fields and reference data */
export function checkDraft(draft: NewDraft, categories: readonly Category[]): Checked {
  const categoryName = findCategory(categories, draft.cat).name;
  const errors = validate({
    category: draft.cat,
    rootChosen: selectedRoot(draft, categories) !== null,
    title: draft.title,
    categoryName,
    description: draft.desc,
    location: draft.loc,
  });
  return { errors, categoryName };
}
