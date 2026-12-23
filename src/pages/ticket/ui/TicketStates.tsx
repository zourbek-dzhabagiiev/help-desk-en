import { Icon, Page, StatePanel } from '@/shared/ui';

const CRUMBS = [{ label: 'Tickets', to: '/tickets' }, { label: 'Ticket' }];

export function TicketLoading() {
  return (
    <Page title="Ticket" crumbs={CRUMBS}>
      <StatePanel icon="clock" title="Loading the ticket…" text="This will take a few seconds." />
    </Page>
  );
}

export function TicketLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Page title="Ticket" crumbs={CRUMBS}>
      <StatePanel
        icon="circle-alert"
        title="Couldn’t load the ticket"
        text="Check your connection and try again."
        alert
      >
        <button type="button" className="btn pri" onClick={onRetry}>
          <Icon name="refresh-cw" />
          Retry
        </button>
      </StatePanel>
    </Page>
  );
}
