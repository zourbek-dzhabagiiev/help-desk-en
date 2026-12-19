import type { FormEvent } from 'react';
import { BusyButton } from '@/components/BusyButton';
import { Field } from '@/components/Field';
import { useFormErrors } from './use-form-errors';
import {
  hasErrors,
  normalizeEmail,
  validateLogin,
  type FieldErrors,
  type LoginField,
} from './validation';

const FIELD_ORDER: readonly LoginField[] = ['email', 'password'];

interface LoginFormProps {
  busy: boolean;
  error: string;
  onSubmit: (email: string, password: string) => void;
}

function LoginFields({ errors }: { errors: FieldErrors<LoginField> }) {
  return (
    <>
      <Field label="Почта" error={errors.email}>
        {control => (
          <input
            {...control}
            className="inp"
            type="email"
            name="email"
            autoComplete="username"
            placeholder="name@campus.ru"
            required
          />
        )}
      </Field>
      <Field label="Пароль" error={errors.password}>
        {control => (
          <input
            {...control}
            className="inp"
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        )}
      </Field>
    </>
  );
}

export function LoginForm({ busy, error, onSubmit }: LoginFormProps) {
  const { formRef, errors, fail, onChange } = useFormErrors(FIELD_ORDER);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const input = { email: String(data.get('email')), password: String(data.get('password')) };
    const found = validateLogin(input);
    if (hasErrors(found)) return fail(found);
    onSubmit(normalizeEmail(input.email), input.password);
  };

  return (
    <form
      ref={formRef}
      noValidate
      style={{ display: 'grid', gap: 14 }}
      onSubmit={submit}
      onChange={onChange}
    >
      <LoginFields errors={errors} />
      <p className="err" role="alert">
        {error}
      </p>
      <BusyButton type="submit" className="btn pri" busy={busy} busyLabel="Входим…">
        Войти
      </BusyButton>
    </form>
  );
}
