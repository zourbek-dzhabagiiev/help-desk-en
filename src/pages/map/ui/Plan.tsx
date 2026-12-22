import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import { Panel } from '@/shared/ui/Panel';
import { BUILDINGS, ZONES, type Building } from '@/shared/config/campus';
import { plural } from '@/shared/lib/format/format';
import type { FloorInfo, RoomInfo } from '../model/plan';

interface RoomCellProps {
  info: RoomInfo;
  building: Building;
  selected: boolean;
}

function RoomCell({ info, building, selected }: RoomCellProps) {
  const { location, tickets, tone } = info;
  const zone = ZONES[location.zone];
  return (
    <Link
      className={`room ${tone}`.trim()}
      to={`?b=${building}&room=${location.id}`}
      aria-current={selected ? 'true' : undefined}
    >
      <b>{location.name}</b>
      <small>
        <Icon name={zone.i} size="s" />
        {zone.l}
      </small>
      {tickets.length ? (
        <span className={`cnt ${tone}`}>
          {tickets.length} {plural(tickets.length, 'заявка', 'заявки', 'заявок')}
          {tone === 'bad' ? ', есть просрочка' : ''}
        </span>
      ) : (
        <small>Заявок нет</small>
      )}
    </Link>
  );
}

interface PlanProps {
  building: Building;
  floors: readonly FloorInfo[];
  roomId: number | null;
}

export function Plan({ building, floors, roomId }: PlanProps) {
  return (
    <Panel pad label={`План: ${BUILDINGS[building]}`}>
      <div className="plan">
        {floors.map(({ floor, rooms }) => (
          <div key={floor} className="floor">
            <span className="fl">
              {floor}
              <span className="sr-only"> этаж</span>
            </span>
            <div className="rooms">
              {rooms.map(info => (
                <RoomCell
                  key={info.location.id}
                  info={info}
                  building={building}
                  selected={info.location.id === roomId}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
