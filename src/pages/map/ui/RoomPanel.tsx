import { Link } from 'react-router-dom';
import { CategoryBadge } from '@/entities/ticket/ui/CategoryBadge';
import { Icon } from '@/shared/ui/Icon';
import { Panel } from '@/shared/ui/Panel';
import { StatusChip } from '@/entities/ticket/ui/StatusChip';
import { ZONES } from '@/shared/config/campus';
import { can } from '@/entities/user/model/roles';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { UserId } from '@/shared/config/ids';
import type { Refs } from '@/entities/ticket/model/refs';
import { DueCell } from '@/entities/ticket/ui/DueCell';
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
      {!tickets.length && <p className="pb small muted">Открытых заявок здесь нет.</p>}
      {can.create(me) && (
        <div className="pb row-flex pt-12">
          <Link className="btn pri" to={`/new?loc=${location.id}`}>
            <Icon name="plus" />
            Заявка в этом помещении
          </Link>
        </div>
      )}
    </Panel>
  );
}
