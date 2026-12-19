import { useState, type RefObject } from 'react';
import type { NewDraft } from './draft';
import { firstInvalid, touchedFields, type FieldName, type FormErrors } from './validate';

/* Первое поле с ошибкой получает фокус: для группы радиокнопок это её первая кнопка */
function focusField(form: HTMLFormElement | null, field: FieldName) {
  const el = form?.querySelector<HTMLElement>(`[data-field="${field}"]`);
  const target = el?.matches('input, select, textarea')
    ? el
    : el?.querySelector<HTMLElement>('input');
  target?.focus();
}

/* Ошибки полей формы: показать новые с фокусом на первом поле, убрать при правке */
export function useFieldErrors(formRef: RefObject<HTMLFormElement | null>) {
  const [errors, setErrors] = useState<FormErrors>({});

  const fail = (found: FormErrors) => {
    setErrors(found);
    const first = firstInvalid(found);
    /* Фокус — после перерисовки, когда у поля уже стоит aria-invalid */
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
