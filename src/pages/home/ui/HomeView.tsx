import { useState } from 'react';
import { firstName, plural } from '@/shared/lib/format/format';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { Page } from '@/shared/ui/page/Page';
import { findUser as lookupUser } from '@/entities/user/model/directory';
import { useDirectory } from '@/entities/user/api/use-directory';
import type { Refs } from '@/entities/ticket/model/refs';
import { AssignDialog } from '@/features/ticket-actions/ui/AssignDialog';
import { Kpis } from './Kpis';
import { LoadPanel } from './LoadPanel';
import { buildOverview, greeting } from '../model/overview';
import { PendingPanel } from './PendingPanel';
import { OverduePanel, QueuePanel } from './TicketsPanels';

interface HomeViewProps {
  me: Me;
  tickets: readonly Ticket[];
  users: readonly User[];
  refs: Refs;
}

function subtitle(late: number): string {
  if (!late) return 'Реакция по всем заявкам в срок';
  return `${late} ${plural(late, 'заявка ждёт', 'заявки ждут', 'заявок ждут')} назначения дольше срока`;
}

export function HomeView({ me, tickets, users, refs }: HomeViewProps) {
  const directory = useDirectory();
  const [assigning, setAssigning] = useState<Ticket | null>(null);
  const overview = buildOverview(tickets, users);
  const ctx = {
    me,
    refs,
    findUser: (id: Parameters<typeof lookupUser>[1]) => lookupUser(directory, id),
  };

  return (
    <Page
      title={`${greeting(new Date().getHours())}, ${firstName(me)}`}
      sub={subtitle(overview.reactOver.length)}
    >
      <Kpis {...overview} />
      {overview.pending.length > 0 && <PendingPanel users={overview.pending} />}
      <div className="grid g2">
        <div className="stack">
          <QueuePanel tickets={overview.queue} onAssign={setAssigning} {...ctx} />
          <OverduePanel tickets={overview.over} {...ctx} />
        </div>
        <LoadPanel load={overview.load} max={overview.maxLoad} />
      </div>
      {assigning && (
        <AssignDialog ticket={assigning} refs={refs} onClose={() => setAssigning(null)} />
      )}
    </Page>
  );
}
