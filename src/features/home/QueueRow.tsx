import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Icon } from '@/shared/ui/Icon';
import { StatusChip } from '@/components/StatusChip';
import { isActive } from '@/shared/config/statuses';
import { nextStep } from '@/domain/sla';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/domain/types';
import type { UserId } from '@/shared/config/ids';
import type { Refs } from '@/state/queries/refs-data';
import { DueCell } from '../tickets/list/DueCell';
import { placeOf } from '../tickets/list/filter';

interface QueueRowProps {
  ticket: Ticket;
  me: Me;
  refs: Refs;
  findUser: (id: UserId | null) => User | undefined;
  /* Кто и что должен сделать дальше; в очереди без исполнителя это очевидно и скрывается */
  showStep?: boolean;
  action?: ReactNode;
}

function Step({ ticket, me, findUser }: Pick<QueueRowProps, 'ticket' | 'me' | 'findUser'>) {
  const step = nextStep(ticket, me, findUser);
  const who = step.mine ? 'вы' : step.who;
  return (
    <span>
      {step.what}
      {who ? `: ${who}` : ''}
    </span>
  );
}

/* Строка заявки для очередей обзора */
export function QueueRow({
  ticket: t,
  me,
  refs,
  findUser,
  showStep = true,
  action,
}: QueueRowProps) {
  const assignee = findUser(t.assignee);
  return (
    <div className="rowi">
      <Link className="rl" to={`/t/${t.id}`}>
        <CategoryBadge categories={refs.categories} id={t.category} />
        <span className="rl-t">
          <span className="t">{t.title}</span>
          <span className="m">
            <span className="num">{t.number}</span>
            <span>
              <Icon name="map-pin" size="s" /> {placeOf(t, refs.locations)}
            </span>
            {showStep && isActive(t) ? (
              <Step ticket={t} me={me} findUser={findUser} />
            ) : (
              assignee && <span>{assignee.name}</span>
            )}
          </span>
        </span>
      </Link>
      <div className="r">
        <StatusChip status={t.status} />
        <DueCell ticket={t} />
        {action}
      </div>
    </div>
  );
}
