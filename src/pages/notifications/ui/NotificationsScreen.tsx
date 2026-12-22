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
