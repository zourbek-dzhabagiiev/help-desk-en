import { useState, type RefObject } from 'react';
import type { NewDraft } from './draft';
import { firstInvalid, touchedFields, type FieldName, type FormErrors } from './validate';

/* The first field with an error gets focus: for a radio group that is its first button */
function focusField(form: HTMLFormElement | null, field: FieldName) {
  const el = form?.querySelector<HTMLElement>(`[data-field="${field}"]`);
  const target = el?.matches('input, select, textarea')
    ? el
    : el?.querySelector<HTMLElement>('input');
  target?.focus();
}

/* Form field errors: show new ones with focus on the first field, clear on edit */
export function useFieldErrors(formRef: RefObject<HTMLFormElement | null>) {
  const [errors, setErrors] = useState<FormErrors>({});

  const fail = (found: FormErrors) => {
    setErrors(found);
    const first = firstInvalid(found);
    /* Focus after the re-render, once the field already has aria-invalid */
    if (first) setTimeout(() => focusField(formRef.current, first));
  };

  const clearErrors = (patch: Partial<NewDraft>) =>
    setErrors(old => {
      const touched = touchedFields(patch);
      return Object.fromEntries(
        Object.entries(old).filter(([f]) => !touched.includes(f as FieldName)),
      );
    });

  return { errors, fail, clearErrors };
}
