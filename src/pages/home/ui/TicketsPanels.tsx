import { EmptyState, Icon, Panel } from '@/shared/ui';
import type { Me, User } from '@/shared/auth';
import type { Ticket, Refs } from '@/entities/ticket';
import type { UserId } from '@/shared/config';
import { QueueRow } from './QueueRow';

interface PanelsProps {
  me: Me;
  refs: Refs;
  findUser: (id: UserId | null) => User | undefined;
}

interface QueuePanelProps extends PanelsProps {
  tickets: readonly Ticket[];
  onAssign: (ticket: Ticket) => void;
}

export function QueuePanel({ tickets, onAssign, ...ctx }: QueuePanelProps) {
  return (
    <Panel title="Unassigned queue" count={tickets.length}>
      {tickets.length ? (
        <div className="rows">
          {tickets.map(t => (
            <QueueRow
              key={t.id}
              ticket={t}
              {...ctx}
              showStep={false}
              action={
                <button type="button" className="btn sm" onClick={() => onAssign(t)}>
                  <Icon name="user-plus" size="s" />
                  Assign
                  <span className="sr-only"> {t.number}</span>
                </button>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState text="The queue is empty. Every ticket is assigned." />
      )}
    </Panel>
  );
}

export function OverduePanel({ tickets, ...ctx }: PanelsProps & { tickets: readonly Ticket[] }) {
  return (
    <Panel title="Overdue resolution" count={tickets.length}>
      {tickets.length ? (
        <div className="rows">
          {tickets.map(t => (
            <QueueRow key={t.id} ticket={t} {...ctx} />
          ))}
        </div>
      ) : (
        <EmptyState text="Nothing overdue." />
      )}
    </Panel>
  );
}
