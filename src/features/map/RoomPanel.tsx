import { Link } from 'react-router-dom';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon } from '@/components/Icon';
import { Panel } from '@/components/Panel';
import { StatusChip } from '@/components/StatusChip';
import { ZONES } from '@/domain/constants/campus';
import { can } from '@/domain/permissions';
import type { Me, Ticket, User, UserId } from '@/domain/types';
import type { Refs } from '@/state/queries/refs-data';
import { DueCell } from '../tickets/list/DueCell';
import { locLabel, type RoomInfo } from './plan';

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
            {assignee ? assignee.name : 'Исполнитель не назначен'}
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
      <Panel title="Выберите помещение">
        <p className="pb small muted">
          Нажмите на помещение на плане, чтобы увидеть его заявки
          {can.create(me) ? ' или создать новую' : ''}.
        </p>
      </Panel>
    );
  }
  const { location, tickets } = info;
  return (
    <Panel title={location.name}>
      <div className="pb" style={{ display: 'grid', gap: 4 }}>
        <p className="small muted">
          {locLabel(location)} · {ZONES[location.zone].l}
        </p>
      </div>
      <div className="rows">
        {tickets.map(t => (
          <RoomTicket key={t.id} ticket={t} refs={refs} findUser={findUser} />
        ))}
      </div>
      {!tickets.length && <p className="pb small muted">Открытых заявок здесь нет.</p>}
      {can.create(me) && (
        <div className="pb row-flex" style={{ paddingTop: 12 }}>
          <Link className="btn pri" to={`/new?loc=${location.id}`}>
            <Icon name="plus" />
            Заявка в этом помещении
          </Link>
        </div>
      )}
    </Panel>
  );
}
