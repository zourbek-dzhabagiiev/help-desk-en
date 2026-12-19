import { Icon } from '@/components/Icon';
import { Page } from '@/layout/Page';
import { StatePanel } from '@/layout/states';
import { useTickets } from '@/state/queries/tickets';
import { useUsers } from '@/state/queries/users';
import { useSession } from '@/state/use-session';
import { UsersView } from './UsersView';

export function UsersScreen() {
  const { me } = useSession();
  const users = useUsers();
  const tickets = useTickets();

  if (me && users.data)
    return <UsersView users={users.data} tickets={tickets.data ?? []} me={me} />;

  const failed = users.isError;
  return (
    <Page title="Пользователи">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Не получилось загрузить пользователей' : 'Загружаем пользователей…'}
        text={failed ? 'Проверьте связь и попробуйте ещё раз.' : 'Это займёт пару секунд.'}
        alert={failed}
      >
        {failed && (
          <button type="button" className="btn pri" onClick={() => void users.refetch()}>
            <Icon name="refresh-cw" />
            Повторить
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
