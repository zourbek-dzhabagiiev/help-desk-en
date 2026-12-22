import { findCategory } from '@/entities/ticket/model/categories';
import type { Category } from '@/entities/ticket/model/ticket';
import type { NewDraft } from './draft';
import { selectedRoot } from './place';
import { validate, type FormErrors } from './validate';

export interface Checked {
  errors: FormErrors;
  categoryName: string;
}

/* Проверка черновика целиком: готовит вход для validate из полей формы и справочника */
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
