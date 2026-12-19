import { Page } from '@/layout/Page';
import { useSession } from '@/state/use-session';
import { IdentityPanel } from './IdentityPanel';
import { LookPanel } from './LookPanel';
import { NotifyPanel } from './NotifyPanel';

export function ProfileScreen() {
  const { me } = useSession();
  if (!me) return null;

  return (
    <Page title="Профиль и настройки">
      <div className="grid g2e">
        <div className="stack">
          <IdentityPanel key={me.id} me={me} />
          <LookPanel />
          <section className="panel pad grid-10" aria-labelledby="pwH">
            <h2 id="pwH" className="fs-15">
              Пароль
            </h2>
            <p className="small muted">
              На тестовом стенде аккаунты общие, поэтому смену пароля в интерфейсе не показываем. В
              API она есть: POST /auth/password/.
            </p>
          </section>
        </div>
        <NotifyPanel me={me} />
      </div>
    </Page>
  );
}
