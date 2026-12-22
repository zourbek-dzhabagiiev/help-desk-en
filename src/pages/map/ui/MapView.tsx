import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BUILDINGS, type Building } from '@/shared/config/campus';
import { plural } from '@/shared/lib/format/format';
import { can } from '@/entities/user/model/roles';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { UserId } from '@/shared/config/ids';
import { Page } from '@/shared/ui/page/Page';
import type { Refs } from '@/entities/ticket/model/refs';
import { BuildingTabs, Legend } from './BuildingTabs';
import { Plan } from './Plan';
import { countInBuilding, floorsOf, parseMapQuery, planTickets, roomInfo } from '../model/plan';
import { RoomPanel } from './RoomPanel';

interface MapViewProps {
  me: Me;
  tickets: readonly Ticket[];
  refs: Refs;
  findUser: (id: UserId | null) => User | undefined;
}

export function MapView({ me, tickets, refs, findUser }: MapViewProps) {
  const [params] = useSearchParams();
  const { locations } = refs;
  const { building, room } = parseMapQuery(params, locations);
  const onPlan = useMemo(() => planTickets(tickets, me), [tickets, me]);

  const counts = Object.fromEntries(
    (Object.keys(BUILDINGS) as Building[]).map(b => [b, countInBuilding(locations, onPlan, b)]),
  ) as Record<Building, number>;
  const selected = locations.find(l => l.id === room);

  return (
    <Page
      title="Карта кампуса"
      sub={`${onPlan.length} ${plural(onPlan.length, 'открытая заявка', 'открытые заявки', 'открытых заявок')} на плане`}
    >
      <div className="row-flex">
        <BuildingTabs current={building} counts={counts} />
        <Legend allTickets={can.allTickets(me)} />
      </div>
      <div className="grid g2">
        <Plan building={building} floors={floorsOf(locations, onPlan, building)} roomId={room} />
        <RoomPanel
          me={me}
          refs={refs}
          info={selected ? roomInfo(selected, onPlan) : null}
          findUser={findUser}
        />
      </div>
    </Page>
  );
}
