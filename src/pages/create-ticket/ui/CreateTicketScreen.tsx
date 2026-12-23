import { useSearchParams } from 'react-router-dom';
import { Icon, Page, StatePanel } from '@/shared/ui';
import { useRefs, useTicket, parseTicketId } from '@/entities/ticket';
import { useSession } from '@/shared/auth';
import { CreatedPanel } from './CreatedPanel';
import { CreateForm } from './CreateForm';

const TITLE = 'New ticket';

/* The /new route: the form, and after submission /new?done=<id> with the confirmation screen.
   A room can be passed in the URL: /new?loc=<id> (this is how the campus map opens the form). */
export function CreateTicketScreen() {
  const { me } = useSession();
  const [params] = useSearchParams();
  const refs = useRefs();
  const doneId = parseTicketId(params.get('done') ?? undefined);
  const done = useTicket(doneId);

  const prefillRoom = parseTicketId(params.get('loc') ?? undefined);

  if (!me) return null;
  if (doneId !== null && done.data) {
    return (
      <Page title="Ticket submitted">
        <CreatedPanel ticket={done.data} />
      </Page>
    );
  }
  if (refs.isError) {
    return (
      <Page title={TITLE}>
        <StatePanel
          icon="circle-alert"
          title="Couldn’t load the form"
          text="Check your connection and try again."
          alert
        >
          <button type="button" className="btn pri" onClick={() => void refs.refetch()}>
            <Icon name="refresh-cw" />
            Retry
          </button>
        </StatePanel>
      </Page>
    );
  }
  if (!refs.data || (doneId !== null && done.isPending)) {
    return (
      <Page title={TITLE}>
        <StatePanel icon="clock" title="Loading…" text="This will take a few seconds." />
      </Page>
    );
  }
  return (
    <Page title={TITLE} sub="Your draft is saved as you type.">
      <CreateForm me={me} refs={refs.data} prefillRoom={prefillRoom} />
    </Page>
  );
}
