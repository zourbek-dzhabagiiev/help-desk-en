import { useParams } from 'react-router-dom';
import { ApiError } from '@/shared/api';
import { canSee, useRefs, useTicket, parseTicketId } from '@/entities/ticket';
import { Forbidden } from '@/entities/user';
import { NotFound } from '@/shared/ui';
import { useSession } from '@/shared/auth';
import { TicketLoadError, TicketLoading } from './TicketStates';
import { TicketView } from './TicketView';

const NOT_FOUND_TEXT = 'Заявки с таким номером нет. Возможно, ссылка устарела.';
const FORBIDDEN_TEXT =
  'Эта заявка видна только заявителю, исполнителю и службе кампуса. Если она ваша, войдите под своим аккаунтом.';

function Forbidden403() {
  return <Forbidden title="У вас нет доступа к этой заявке" text={FORBIDDEN_TEXT} />;
}

/* Маршрут /t/:id: загрузка, ошибка, «не найдена» и «нет доступа», затем сама карточка */
export function TicketScreen() {
  const { me } = useSession();
  const id = parseTicketId(useParams().id);
  const ticket = useTicket(id);
  const refs = useRefs();

  if (!me) return null;
  if (id === null) return <NotFound text={NOT_FOUND_TEXT} />;

  const error = ticket.error ?? refs.error;
  if (error instanceof ApiError && error.status === 404) return <NotFound text={NOT_FOUND_TEXT} />;
  if (error instanceof ApiError && error.status === 403) return <Forbidden403 />;
  if (ticket.isError || refs.isError) {
    return <TicketLoadError onRetry={() => void Promise.all([ticket.refetch(), refs.refetch()])} />;
  }
  if (!ticket.data || !refs.data) return <TicketLoading />;
  if (!canSee(ticket.data, me)) return <Forbidden403 />;
  return <TicketView ticket={ticket.data} me={me} refs={refs.data} />;
}
