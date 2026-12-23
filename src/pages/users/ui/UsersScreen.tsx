import { Icon, Page, StatePanel } from '@/shared/ui';
import { useTickets } from '@/entities/ticket';
import { useUsers } from '@/entities/user';
import { useSession } from '@/shared/auth';
import { UsersView } from './UsersView';

export function UsersScreen() {
  const { me } = useSession();
  const users = useUsers();
  const tickets = useTickets();

  if (me && users.data)
    return <UsersView users={users.data} tickets={tickets.data ?? []} me={me} />;

  const failed = users.isError;
  return (
    <Page title="Users">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Couldn’t load users' : 'Loading users…'}
        text={failed ? 'Check your connection and try again.' : 'This will take a few seconds.'}
        alert={failed}
      >
        {failed && (
          <button type="button" className="btn pri" onClick={() => void users.refetch()}>
            <Icon name="refresh-cw" />
            Retry
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
