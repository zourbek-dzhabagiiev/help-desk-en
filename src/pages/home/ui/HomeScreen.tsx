import { Icon, Page, StatePanel } from '@/shared/ui';
import { useRefs, useTickets } from '@/entities/ticket';
import { useUsers } from '@/entities/user';
import { useSession } from '@/shared/auth';
import { HomeView } from './HomeView';

export function HomeScreen() {
  const { me } = useSession();
  const tickets = useTickets();
  const users = useUsers();
  const refs = useRefs();

  if (!me) return null;
  if (tickets.data && users.data && refs.data)
    return <HomeView me={me} tickets={tickets.data} users={users.data} refs={refs.data} />;

  const failed = tickets.isError || users.isError || refs.isError;
  return (
    <Page title="Overview">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Couldn’t load the overview' : 'Loading the overview…'}
        text={failed ? 'Check your connection and try again.' : 'This will take a few seconds.'}
        alert={failed}
      >
        {failed && (
          <button
            type="button"
            className="btn pri"
            onClick={() => void Promise.all([tickets.refetch(), users.refetch(), refs.refetch()])}
          >
            <Icon name="refresh-cw" />
            Retry
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
