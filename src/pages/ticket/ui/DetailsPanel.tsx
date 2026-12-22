import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/shared/ui/Avatar';
import { CategoryBadge } from '@/entities/ticket/ui/CategoryBadge';
import { Panel } from '@/shared/ui/Panel';
import { findCategory, locationLabel, rootCategory } from '@/entities/ticket/model/categories';
import { when } from '@/shared/lib/format/format';
import { can, isAdmin, isApplicant } from '@/entities/user/model/roles';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { UserId } from '@/shared/config/ids';
import type { Refs } from '@/entities/ticket/model/refs';

interface DetailsPanelProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
  findUser: (id: UserId | null) => User | undefined;
}

function Person({ user, note }: { user: User | undefined; note?: string }) {
  return (
    <span className="who">
      <Avatar name={user?.name} />
      <span>
        {user?.name}
        {note && <small>{note}</small>}
      </span>
    </span>
  );
}

function AssigneeCell({ ticket, me, user }: { ticket: Ticket; me: Me; user: User | undefined }) {
  if (ticket.assignee === null) return <span className="muted">Не назначен</span>;
  if (isApplicant(me)) return 'Назначен';
  return <Person user={user} note={can.staff(me) ? user?.phone : undefined} />;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </>
  );
}

export function DetailsPanel({ ticket: t, me, refs, findUser }: DetailsPanelProps) {
  const place = refs.locations.find(l => l.id === t.location);
  const category = findCategory(refs.categories, t.category);
  const applicant = findUser(t.applicant);
  return (
    <Panel title="Детали">
      <div className="pb">
        <dl className="dl">
          <Row label="Где">
            <b>{place?.name ?? t.location_name}</b>
            <small>{locationLabel(place)}</small>
            {isAdmin(me) && place && (
              <Link className="small" to={`/map?b=${place.building}&room=${place.id}`}>
                Показать на карте
              </Link>
            )}
          </Row>
          <Row label="Заявитель">
            <Person user={applicant} note={can.staff(me) ? applicant?.email : undefined} />
          </Row>
          <Row label="Исполнитель">
            <AssigneeCell ticket={t} me={me} user={findUser(t.assignee)} />
          </Row>
          <Row label="Категория">
            <span className="who">
              <CategoryBadge categories={refs.categories} id={t.category} />
              <span>
                {category.name}
                <small>{rootCategory(refs.categories, t.category).name}</small>
              </span>
            </span>
          </Row>
          <Row label="Создана">
            <span className="num">{when(t.created_at)}</span>
          </Row>
        </dl>
      </div>
    </Panel>
  );
}
