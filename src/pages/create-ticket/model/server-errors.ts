import { isApiError } from '@/shared/api';
import type { FieldName, FormErrors } from './validate';

/* Server fields → form fields */
const SERVER_FIELDS: Record<string, FieldName> = {
  title: 'title',
  description: 'description',
  location: 'location',
  location_detail: 'detail',
  category: 'category',
};

export interface SubmitFailure {
  fields: FormErrors;
  /* An error not tied to a field: shown above the submit button */
  message: string;
}

export function submitFailure(error: unknown): SubmitFailure {
  const fields: FormErrors = {};
  if (isApiError(error)) {
    for (const [server, field] of Object.entries(SERVER_FIELDS)) {
      const text = error.field(server);
      if (text) fields[field] = text;
    }
    if (Object.keys(fields).length) return { fields, message: '' };
    return { fields, message: error.text };
  }
  return { fields, message: 'Couldn’t submit the ticket. Try again.' };
}
