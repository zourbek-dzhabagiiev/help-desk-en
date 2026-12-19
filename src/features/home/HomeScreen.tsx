import { Icon } from '@/components/Icon';
import { Page } from '@/layout/Page';
import { StatePanel } from '@/layout/states';
import { useRefs } from '@/state/queries/refs';
import { useTickets } from '@/state/queries/tickets';
import { useUsers } from '@/state/queries/users';
import { useSession } from '@/state/use-session';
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
    <Page title="Обзор">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Не получилось загрузить обзор' : 'Загружаем обзор…'}
        text={failed ? 'Проверьте связь и попробуйте ещё раз.' : 'Это займёт пару секунд.'}
        alert={failed}
      >
        {failed && (
          <button
            type="button"
            className="btn pri"
            onClick={() => void Promise.all([tickets.refetch(), users.refetch(), refs.refetch()])}
          >
            <Icon name="refresh-cw" />
            Повторить
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
