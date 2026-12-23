import { Icon, Page, StatePanel } from '@/shared/ui';
import { findUser as lookupUser, useDirectory } from '@/entities/user';
import { useRefs, useTickets } from '@/entities/ticket';
import { useSession } from '@/shared/auth';
import { MapView } from './MapView';

export function MapScreen() {
  const { me } = useSession();
  const tickets = useTickets();
  const refs = useRefs();
  const directory = useDirectory();

  if (!me) return null;
  if (tickets.data && refs.data) {
    return (
      <MapView
        me={me}
        tickets={tickets.data}
        refs={refs.data}
        findUser={id => lookupUser(directory, id)}
      />
    );
  }

  const failed = tickets.isError || refs.isError;
  return (
    <Page title="Campus map">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Couldn’t load the map' : 'Loading the map…'}
        text={failed ? 'Check your connection and try again.' : 'This will take a few seconds.'}
        alert={failed}
      >
        {failed && (
          <button
            type="button"
            className="btn pri"
            onClick={() => void Promise.all([tickets.refetch(), refs.refetch()])}
          >
            <Icon name="refresh-cw" />
            Retry
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
