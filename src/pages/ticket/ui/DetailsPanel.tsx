import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, Panel } from '@/shared/ui';
import {
  CategoryBadge,
  findCategory,
  locationLabel,
  rootCategory,
  type Ticket,
  type Refs,
} from '@/entities/ticket';
import { when } from '@/shared/lib/format';
import { can, isAdmin, isApplicant } from '@/entities/user';
import type { Me, User } from '@/shared/auth';
import type { UserId } from '@/shared/config';

interface DetailsPanelProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
  findUser: (id: UserId | null) => User | undefined;
}

function breakAfterAt(text: string) {
  const at = text.indexOf('@') + 1;
  if (!at) return text;
  return (
    <>
      {text.slice(0, at)}
      <wbr />
      {text.slice(at)}
    </>
  );
}

function Person({ user, note }: { user: User | undefined; note?: string }) {
  return (
    <span className="who">
      <Avatar name={user?.name} />
      <span>
        {user?.name}
        {note && <small>{breakAfterAt(note)}</small>}
      </span>
    </span>
  );
}

function AssigneeCell({ ticket, me, user }: { ticket: Ticket; me: Me; user: User | undefined }) {
  if (ticket.assignee === null) return <span className="muted">Unassigned</span>;
  if (isApplicant(me)) return 'Assigned';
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
    <Panel title="Details">
      <div className="pb">
        <dl className="dl">
          <Row label="Where">
            <b>{place?.name ?? t.location_name}</b>
            <small>{locationLabel(place)}</small>
            {isAdmin(me) && place && (
              <Link className="small" to={`/map?b=${place.building}&room=${place.id}`}>
                Show on map
              </Link>
            )}
          </Row>
          <Row label="Requester">
            <Person user={applicant} note={can.staff(me) ? applicant?.email : undefined} />
          </Row>
          <Row label="Technician">
            <AssigneeCell ticket={t} me={me} user={findUser(t.assignee)} />
          </Row>
          <Row label="Category">
            <span className="who">
              <CategoryBadge categories={refs.categories} id={t.category} />
              <span>
                {category.name}
                <small>{rootCategory(refs.categories, t.category).name}</small>
              </span>
            </span>
          </Row>
          <Row label="Created">
            <span className="num">{when(t.created_at)}</span>
          </Row>
        </dl>
      </div>
    </Panel>
  );
}
