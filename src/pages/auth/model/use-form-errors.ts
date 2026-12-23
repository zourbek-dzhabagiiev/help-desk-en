import { useRef, useState, type ChangeEvent, type RefObject } from 'react';
import { firstErrorField, type FieldErrors } from './validation';

interface FormErrors<K extends string> {
  formRef: RefObject<HTMLFormElement | null>;
  errors: FieldErrors<K>;
  /* Shows the errors and moves focus to the first invalid field */
  fail: (next: FieldErrors<K>) => void;
  reset: () => void;
  /* A field’s error disappears as soon as something in it changes */
  onChange: (e: ChangeEvent<HTMLFormElement>) => void;
}

export function useFormErrors<K extends string>(order: readonly K[]): FormErrors<K> {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors<K>>({});

  const fail = (next: FieldErrors<K>) => {
    setErrors(next);
    const field = firstErrorField(next, order);
    const control = field && formRef.current?.elements.namedItem(field);
    if (control instanceof HTMLElement) control.focus();
  };

  const onChange = (e: ChangeEvent<HTMLFormElement>) => {
    const { target } = e;
    if (!(target instanceof HTMLInputElement) || !(target.name in errors)) return;
    setErrors(prev => ({ ...prev, [target.name]: undefined }));
  };

  return { formRef, errors, fail, reset: () => setErrors({}), onChange };
}
