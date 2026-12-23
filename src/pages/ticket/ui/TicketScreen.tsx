import { useParams } from 'react-router-dom';
import { ApiError } from '@/shared/api';
import { canSee, useRefs, useTicket, parseTicketId } from '@/entities/ticket';
import { Forbidden } from '@/entities/user';
import { NotFound } from '@/shared/ui';
import { useSession } from '@/shared/auth';
import { TicketLoadError, TicketLoading } from './TicketStates';
import { TicketView } from './TicketView';

const NOT_FOUND_TEXT = 'There’s no ticket with that number. The link may be out of date.';
const FORBIDDEN_TEXT =
  'Only the requester, the technician and Campus services can see this ticket. If it’s yours, sign in with your account.';

function Forbidden403() {
  return <Forbidden title="You don’t have access to this ticket" text={FORBIDDEN_TEXT} />;
}

/* The /t/:id route: loading, error, “not found” and “access denied”, then the card itself */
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
