import { Icon } from '@/shared/ui/Icon';
import { Page } from '@/shared/ui/page/Page';
import { StatePanel } from '@/shared/ui/state-views';
import { findUser as lookupUser } from '@/state/directory';
import { useDirectory } from '@/state/queries/directory';
import { useRefs } from '@/state/queries/refs';
import { useTickets } from '@/state/queries/tickets';
import { useSession } from '@/shared/auth/use-session';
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
    <Page title="Карта кампуса">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Не получилось загрузить карту' : 'Загружаем карту…'}
        text={failed ? 'Проверьте связь и попробуйте ещё раз.' : 'Это займёт пару секунд.'}
        alert={failed}
      >
        {failed && (
          <button
            type="button"
            className="btn pri"
            onClick={() => void Promise.all([tickets.refetch(), refs.refetch()])}
          >
            <Icon name="refresh-cw" />
            Повторить
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
