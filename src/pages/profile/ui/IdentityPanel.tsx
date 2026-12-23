import { Avatar, BusyButton, Field } from '@/shared/ui';
import { ROLES } from '@/shared/config';
import type { Me } from '@/shared/auth';
import { visibleRoles } from '@/entities/user';
import { useProfileForm } from '../model/use-profile-form';

function ProfileForm({ me }: { me: Me }) {
  const form = useProfileForm(me);
  return (
    <form className="fgrid align-start" noValidate onSubmit={form.submit}>
      <Field label="Full name" className="full" error={form.errors.name}>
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
      <Field label="Phone" error={form.errors.phone}>
        {control => (
          <input
            {...control}
            className="inp"
            type="tel"
            autoComplete="tel"
            placeholder="+1 555 010-0000"
            value={form.phone}
            onChange={e => form.setPhone(e.target.value)}
          />
        )}
      </Field>
      <Field label="Email" hint="The administrator changes email addresses">
        {control => <input {...control} className="inp" value={me.email} readOnly />}
      </Field>
      <div className="full">
        <BusyButton type="submit" className="btn" busy={form.busy}>
          Save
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
    <section className="panel pad grid-14" aria-labelledby="pH">
      <div className="row-flex">
        <Avatar name={me.name} size="l" />
        <div>
          <h2 id="pH" className="fs-17">
            {me.name}
          </h2>
          <p className="small muted">{roles}</p>
        </div>
      </div>
      <ProfileForm me={me} />
    </section>
  );
}
