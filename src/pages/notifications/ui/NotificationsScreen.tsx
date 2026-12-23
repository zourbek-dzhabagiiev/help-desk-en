import { Icon, Page, StatePanel } from '@/shared/ui';
import { useNotifications } from '@/shared/api';
import { useTickets } from '@/entities/ticket';
import { NotificationsView } from './NotificationsView';

export function NotificationsScreen() {
  const notifications = useNotifications();
  const tickets = useTickets();

  if (notifications.data)
    return <NotificationsView list={notifications.data} tickets={tickets.data ?? []} />;

  const failed = notifications.isError;
  return (
    <Page title="Notifications">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Couldn’t load notifications' : 'Loading notifications…'}
        text={failed ? 'Check your connection and try again.' : 'This will take a few seconds.'}
        alert={failed}
      >
        {failed && (
          <button type="button" className="btn pri" onClick={() => void notifications.refetch()}>
            <Icon name="refresh-cw" />
            Retry
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
