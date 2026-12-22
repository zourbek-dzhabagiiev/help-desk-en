import { Icon } from '@/shared/ui/Icon';
import { Page } from '@/shared/ui/page/Page';
import { StatePanel } from '@/shared/ui/state-views';
import { useNotifications } from '@/shared/api/notifications/queries';
import { useTickets } from '@/entities/ticket/api/use-tickets';
import { NotificationsView } from './NotificationsView';

export function NotificationsScreen() {
  const notifications = useNotifications();
  const tickets = useTickets();

  if (notifications.data)
    return <NotificationsView list={notifications.data} tickets={tickets.data ?? []} />;

  const failed = notifications.isError;
  return (
    <Page title="Уведомления">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Не получилось загрузить уведомления' : 'Загружаем уведомления…'}
        text={failed ? 'Проверьте связь и попробуйте ещё раз.' : 'Это займёт пару секунд.'}
        alert={failed}
      >
        {failed && (
          <button type="button" className="btn pri" onClick={() => void notifications.refetch()}>
            <Icon name="refresh-cw" />
            Повторить
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
