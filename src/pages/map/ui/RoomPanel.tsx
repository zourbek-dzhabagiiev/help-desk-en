import { Link } from 'react-router-dom';
import { CategoryBadge, StatusChip, type Ticket, type Refs, DueCell } from '@/entities/ticket';
import { Icon, Panel } from '@/shared/ui';
import { ZONES, type UserId } from '@/shared/config';
import { can } from '@/entities/user';
import type { Me, User } from '@/shared/auth';
import { locLabel, type RoomInfo } from '../model/plan';

interface RoomPanelProps {
  me: Me;
  refs: Refs;
  info: RoomInfo | null;
  findUser: (id: UserId | null) => User | undefined;
}

function RoomTicket({
  ticket: t,
  refs,
  findUser,
}: Pick<RoomPanelProps, 'refs' | 'findUser'> & { ticket: Ticket }) {
  const assignee = findUser(t.assignee);
  return (
    <Link className="rowi" to={`/t/${t.id}`}>
      <span className="rl">
        <CategoryBadge categories={refs.categories} id={t.category} />
        <span className="rl-t">
          <span className="t">{t.title}</span>
          <span className="m">
            <span className="num">{t.number}</span>
            {assignee ? assignee.name : 'No technician assigned'}
          </span>
        </span>
      </span>
      <span className="r">
        <StatusChip status={t.status} />
        <DueCell ticket={t} />
      </span>
    </Link>
  );
}

export function RoomPanel({ me, refs, info, findUser }: RoomPanelProps) {
  if (!info) {
    return (
      <Panel title="Select a room">
        <p className="pb small muted">
          Select a room on the plan to see its tickets
          {can.create(me) ? ' or create a new one' : ''}.
        </p>
      </Panel>
    );
  }
  const { location, tickets } = info;
  return (
    <Panel title={location.name}>
      <div className="pb grid-4">
        <p className="small muted">
          {locLabel(location)} · {ZONES[location.zone].l}
        </p>
      </div>
      <div className="rows">
        {tickets.map(t => (
          <RoomTicket key={t.id} ticket={t} refs={refs} findUser={findUser} />
        ))}
      </div>
      {!tickets.length && <p className="pb small muted">No open tickets here.</p>}
      {can.create(me) && (
        <div className="pb row-flex pt-12">
          <Link className="btn pri" to={`/new?loc=${location.id}`}>
            <Icon name="plus" />
            New ticket for this room
          </Link>
        </div>
      )}
    </Panel>
  );
}
