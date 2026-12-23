import type { CSSProperties } from 'react';
import { Icon, iconNameOr } from '@/shared/ui';
import {
  PriorityChip,
  StatusChip,
  categoryColorKey,
  categoryIcon,
  findCategory,
  type Ticket,
  type Refs,
} from '@/entities/ticket';
import { isApplicant } from '@/entities/user';
import type { Me } from '@/shared/auth';
import { plural } from '@/shared/lib/format';

interface TicketMetaProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
}

/* The row of chips under the heading: status, priority (not for the requester), category, reopens, location */
export function TicketMeta({ ticket: t, me, refs }: TicketMetaProps) {
  const place = refs.locations.find(l => l.id === t.location)?.name ?? t.location_name;
  const catStyle = {
    '--cc': `var(--cat-${categoryColorKey(refs.categories, t.category)})`,
  } as CSSProperties;
  return (
    <div className="row-flex meta">
      <StatusChip status={t.status} />
      {!isApplicant(me) && <PriorityChip priority={t.priority} />}
      <span className="tag cat" style={catStyle}>
        <Icon name={iconNameOr(categoryIcon(refs.categories, t.category), 'wrench')} size="s" />
        {findCategory(refs.categories, t.category).name}
      </span>
      {t.reopen_count > 0 && (
        <span className="tag warn">
          <Icon name="rotate-ccw" size="s" />
          Reopened {t.reopen_count} {plural(t.reopen_count, 'time', 'times', 'times')}
        </span>
      )}
      <span className="tag">
        <Icon name="map-pin" size="s" />
        {place}
      </span>
    </div>
  );
}
