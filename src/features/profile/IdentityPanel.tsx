import { Avatar } from '@/components/Avatar';
import { BusyButton } from '@/components/BusyButton';
import { Field } from '@/components/Field';
import { ROLES } from '@/domain/constants/roles';
import type { Me } from '@/domain/types';
import { visibleRoles } from '@/domain/user-roles';
import { useProfileForm } from './use-profile-form';

function ProfileForm({ me }: { me: Me }) {
  const form = useProfileForm(me);
  return (
    <form className="fgrid" style={{ alignItems: 'start' }} noValidate onSubmit={form.submit}>
      <Field label="Имя и фамилия" className="full" error={form.errors.name}>
        {control => (
          <input
            {...control}
            className="inp"
            autoComplete="name"
            value={form.name}
            onChange={e => form.setName(e.target.value)}
          />
        )}
      </Field>
      <Field label="Телефон" error={form.errors.phone}>
        {control => (
          <input
            {...control}
            className="inp"
            type="tel"
            autoComplete="tel"
            placeholder="+7 900 000-00-00"
            value={form.phone}
            onChange={e => form.setPhone(e.target.value)}
          />
        )}
      </Field>
      <Field label="Почта" hint="Почту меняет администратор">
        {control => <input {...control} className="inp" value={me.email} readOnly />}
      </Field>
      <div className="full">
        <BusyButton type="submit" className="btn" busy={form.busy}>
          Сохранить
        </BusyButton>
      </div>
    </form>
  );
}

export function IdentityPanel({ me }: { me: Me }) {
  const roles = visibleRoles(me.roles)
    .map(r => ROLES[r])
    .join(', ');
  return (
    <section className="panel pad" aria-labelledby="pH" style={{ display: 'grid', gap: 14 }}>
      <div className="row-flex">
        <Avatar name={me.name} size="l" />
        <div>
          <h2 id="pH" style={{ fontSize: 17 }}>
            {me.name}
          </h2>
          <p className="small muted">{roles}</p>
        </div>
      </div>
      <ProfileForm me={me} />
    </section>
  );
}
