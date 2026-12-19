import { actionsFor } from '@/domain/actions';
import { isAdmin } from '@/domain/permissions';
import type { Me, Ticket, UserId } from '@/domain/types';
import { Page } from '@/layout/Page';
import { findUser as lookupUser } from '@/state/directory';
import { useDirectory } from '@/state/queries/directory';
import type { Refs } from '@/state/queries/refs-data';
import { useTickets } from '@/state/queries/tickets';
import { DescriptionPanel } from './DescriptionPanel';
import { DiscussionPanel } from './discussion/DiscussionPanel';
import { DetailsPanel } from './DetailsPanel';
import { ExecPanel } from './ExecPanel';
import { FilesPanel } from './files/FilesPanel';
import { LinksPanel } from './LinksPanel';
import { NextStepPanel } from './NextStepPanel';
import { TicketActions } from './TicketActions';
import { TicketMeta } from './TicketMeta';
import { showsExecPanel } from './ticket-view';

interface TicketViewProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
}

export function TicketView({ ticket: t, me, refs }: TicketViewProps) {
  const directory = useDirectory();
  const known = useTickets().data ?? [];
  const findUser = (id: UserId | null) => lookupUser(directory, id);

  return (
    <Page
      title={t.title}
      docTitle={t.number}
      crumbs={[
        { label: 'Заявки', to: '/tickets' },
        { label: t.number, num: true },
      ]}
      action={<TicketActions actions={actionsFor(t, me)} />}
    >
      <TicketMeta ticket={t} me={me} refs={refs} />
      {showsExecPanel(t, me) && <ExecPanel ticket={t} me={me} />}
      <NextStepPanel ticket={t} me={me} findUser={findUser} />
      <div className="grid g2">
        <div className="stack">
          <DescriptionPanel ticket={t} />
          <FilesPanel ticket={t} me={me} />
          <DiscussionPanel ticket={t} me={me} />
        </div>
        <aside className="stack" aria-label="Подробности">
          <DetailsPanel ticket={t} me={me} refs={refs} findUser={findUser} />
          {isAdmin(me) && <LinksPanel ticket={t} known={known} />}
        </aside>
      </div>
    </Page>
  );
}
