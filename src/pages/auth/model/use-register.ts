import { useState, type FormEvent } from 'react';
import { register } from '@/shared/api/endpoints/auth';
import { registerFailure } from './messages';
import { useFormErrors } from './use-form-errors';
import {
  hasErrors,
  normalizeEmail,
  validateRegister,
  type RegisterField,
  type RegisterInput,
} from './validation';

const FIELD_ORDER: readonly RegisterField[] = ['name', 'email', 'password', 'consent'];

function readInput(form: HTMLFormElement): RegisterInput {
  const data = new FormData(form);
  return {
    name: String(data.get('name')),
    email: String(data.get('email')),
    password: String(data.get('password')),
    consent: data.get('consent') !== null,
  };
}

export function useRegister(onDone: () => void) {
  const form = useFormErrors(FIELD_ORDER);
  const { fail, reset } = form;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = readInput(e.currentTarget);
    const found = validateRegister(input);
    if (hasErrors(found)) return fail(found);
    reset();
    setError('');
    setBusy(true);
    try {
      await register({
        full_name: input.name.trim(),
        email: normalizeEmail(input.email),
        password: input.password,
        consent_accepted: true,
      });
      onDone();
    } catch (err) {
      setBusy(false);
      const failure = registerFailure(err);
      if (failure.field) fail({ [failure.field]: failure.message });
      else setError(failure.message);
    }
  };

  return { ...form, busy, error, submit };
}
