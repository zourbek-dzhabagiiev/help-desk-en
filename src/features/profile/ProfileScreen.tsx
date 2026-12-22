import { Page } from '@/shared/ui/page/Page';
import { useSession } from '@/shared/auth/use-session';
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
        </div>
        <NotifyPanel me={me} />
      </div>
    </Page>
  );
}
