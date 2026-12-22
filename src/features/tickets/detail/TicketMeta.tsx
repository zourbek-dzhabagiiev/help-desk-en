import type { CSSProperties } from 'react';
import { Icon } from '@/shared/ui/Icon';
import { iconNameOr } from '@/shared/ui/icon-names';
import { PriorityChip } from '@/entities/ticket/ui/PriorityChip';
import { StatusChip } from '@/entities/ticket/ui/StatusChip';
import { categoryColorKey, categoryIcon, findCategory } from '@/entities/ticket/model/categories';
import { isApplicant } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { Refs } from '@/entities/ticket/model/refs';
import { plural } from '@/shared/lib/format/format';

interface TicketMetaProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
}

/* Строка чипов под заголовком: статус, срочность (не для заявителя), категория, переоткрытия, место */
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
          Переоткрыта {t.reopen_count} {plural(t.reopen_count, 'раз', 'раза', 'раз')}
        </span>
      )}
      <span className="tag">
        <Icon name="map-pin" size="s" />
        {place}
      </span>
    </div>
  );
}
