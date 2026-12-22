import { EmptyState } from '@/shared/ui/EmptyState';
import { Icon } from '@/shared/ui/Icon';
import { Panel } from '@/shared/ui/Panel';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { UserId } from '@/shared/config/ids';
import type { Refs } from '@/entities/ticket/model/refs';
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
    <Panel title="Очередь без исполнителя" count={tickets.length}>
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
                  Назначить
                  <span className="sr-only"> {t.number}</span>
                </button>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState text="Очередь пуста — все заявки распределены." />
      )}
    </Panel>
  );
}

export function OverduePanel({ tickets, ...ctx }: PanelsProps & { tickets: readonly Ticket[] }) {
  return (
    <Panel title="Горит по срокам выполнения" count={tickets.length}>
      {tickets.length ? (
        <div className="rows">
          {tickets.map(t => (
            <QueueRow key={t.id} ticket={t} {...ctx} />
          ))}
        </div>
      ) : (
        <EmptyState text="Просрочек нет." />
      )}
    </Panel>
  );
}
