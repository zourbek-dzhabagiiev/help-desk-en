import { Icon } from '@/shared/ui/Icon';
import { Page } from '@/shared/ui/page/Page';
import { StatePanel } from '@/shared/ui/state-views';
import { useRefs } from '@/entities/ticket/api/use-refs';
import { useTickets } from '@/entities/ticket/api/use-tickets';
import { useSession } from '@/shared/auth/use-session';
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
    <Page title="Заявки">
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Не получилось загрузить заявки' : 'Загружаем заявки…'}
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
