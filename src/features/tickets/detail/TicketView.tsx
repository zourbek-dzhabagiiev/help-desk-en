import { actionsFor } from '@/entities/ticket/model/actions';
import { isAdmin } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { UserId } from '@/shared/config/ids';
import { Page } from '@/shared/ui/page/Page';
import { ActionDialog } from '../actions/ActionDialog';
import { useTicketActions } from '../actions/use-ticket-actions';
import { findUser as lookupUser } from '@/entities/user/model/directory';
import { useDirectory } from '@/entities/user/api/use-directory';
import type { Refs } from '@/entities/ticket/model/refs';
import { useTickets } from '@/entities/ticket/api/use-tickets';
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
  const control = useTicketActions(t);
  const findUser = (id: UserId | null) => lookupUser(directory, id);

  return (
    <Page
      title={t.title}
      docTitle={t.number}
      crumbs={[
        { label: 'Заявки', to: '/tickets' },
        { label: t.number, num: true },
      ]}
      action={<TicketActions actions={actionsFor(t, me)} control={control} />}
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
          {isAdmin(me) && (
            <LinksPanel ticket={t} known={known} onLink={() => control.run('link')} />
          )}
        </aside>
      </div>
      {control.dialog && (
        <ActionDialog
          action={control.dialog}
          ticket={t}
          me={me}
          refs={refs}
          onClose={control.closeDialog}
        />
      )}
    </Page>
  );
}
