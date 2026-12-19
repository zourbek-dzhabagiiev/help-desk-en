import { BusyButton } from '@/components/BusyButton';
import { Field } from '@/components/Field';
import { ConsentField } from './ConsentField';
import { useRegister } from './use-register';

export function RegisterForm({ onDone }: { onDone: () => void }) {
  const { formRef, errors, busy, error, submit, onChange } = useRegister(onDone);
  return (
    <form
      ref={formRef}
      noValidate
      style={{ display: 'grid', gap: 14 }}
      onSubmit={submit}
      onChange={onChange}
    >
      <Field label="Имя и фамилия" error={errors.name}>
        {control => <input {...control} className="inp" name="name" autoComplete="name" required />}
      </Field>
      <Field label="Рабочая почта" error={errors.email}>
        {control => (
          <input
            {...control}
            className="inp"
            type="email"
            name="email"
            autoComplete="email"
            required
          />
        )}
      </Field>
      <Field label="Пароль" hint="Не короче 8 символов, не слишком простой" error={errors.password}>
        {control => (
          <input
            {...control}
            className="inp"
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        )}
      </Field>
      <ConsentField error={errors.consent} />
      <p className="err" role="alert">
        {error}
      </p>
      <BusyButton type="submit" className="btn pri" busy={busy} busyLabel="Отправляем…">
        Зарегистрироваться
      </BusyButton>
    </form>
  );
}
