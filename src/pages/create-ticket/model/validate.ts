import { plural } from '@/shared/lib/format';
import type { NewDraft } from './draft';

export const MIN_TITLE = 5;

export interface FormInput {
  category: number | null;
  /* A section is chosen, but not a subcategory */
  rootChosen: boolean;
  title: string;
  /* Category name: the default subject if the requester didn’t enter one */
  categoryName: string;
  description: string;
  location: number | null;
}

export type FieldName = 'category' | 'location' | 'detail' | 'title' | 'description';
export type FormErrors = Partial<Record<FieldName, string>>;

/* Field order on screen: focus goes to the first one with an error */
export const FIELD_ORDER: readonly FieldName[] = [
  'category',
  'location',
  'detail',
  'title',
  'description',
];

export const resolveTitle = (typed: string, categoryName: string): string =>
  typed.trim() || categoryName;

/* All errors at once, so the requester can fix the form in one go */
export function validate(input: FormInput): FormErrors {
  const errors: FormErrors = {};
  const typed = input.title.trim();
  const title = resolveTitle(typed, input.categoryName);

  if (input.category === null) {
    errors.category = input.rootChosen ? 'Tell us what exactly happened' : 'Select what happened';
  }
  if (input.location === null) {
    errors.location = 'Select a room so the technician can find the place';
  }
  /* An empty subject is taken from the category, so without a category it is not checked */
  if ((input.category !== null || typed) && title.length < MIN_TITLE) {
    errors.title = `Subject must be at least ${MIN_TITLE} characters`;
  }
  if (!input.description.trim()) {
    errors.description = 'Describe the problem so the technician understands what happened';
  }
  return errors;
}

export const firstInvalid = (errors: FormErrors): FieldName | null =>
  FIELD_ORDER.find(f => errors[f]) ?? null;

export function invalidSummary(errors: FormErrors): string {
  const n = Object.keys(errors).length;
  return `Check the form: ${n} ${plural(n, 'field has an error', 'fields have errors', 'fields have errors')}`;
}

const FIELD_OF_KEY: Partial<Record<keyof NewDraft, FieldName>> = {
  root: 'category',
  cat: 'category',
  b: 'location',
  f: 'location',
  loc: 'location',
  detail: 'detail',
  title: 'title',
  desc: 'description',
};

/* Form fields touched by an edit: their errors are stale after it */
export const touchedFields = (patch: Partial<NewDraft>): FieldName[] => [
  ...new Set((Object.keys(patch) as (keyof NewDraft)[]).flatMap(k => FIELD_OF_KEY[k] ?? [])),
];
