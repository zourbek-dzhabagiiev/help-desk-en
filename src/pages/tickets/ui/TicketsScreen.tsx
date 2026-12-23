import { Icon, Page, StatePanel } from '@/shared/ui';
import { useRefs, useTickets } from '@/entities/ticket';
import { useSession } from '@/shared/auth';
import { TicketsView } from './TicketsView';

export function TicketsScreen() {
  const { me } = useSession();
  const tickets = useTickets();
  const refs = useRefs();

  if (!me) return null;
  if (tickets.data && refs.data)
    return <TicketsView me={me} tickets={tickets.data} refs={refs.data} />;

  const failed = tickets.isError || refs.isError;
  return (
    <Page title="Tickets">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Couldn’t load tickets' : 'Loading tickets…'}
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
