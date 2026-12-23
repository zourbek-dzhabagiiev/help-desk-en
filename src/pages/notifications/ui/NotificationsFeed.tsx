import type { AppNotification } from '@/shared/api';
import { StatePanel } from '@/shared/ui';
import { groupByDay, type NotificationFilter } from '../model/group';
import { NotificationItem } from './NotificationItem';

interface NotificationsFeedProps {
  list: readonly AppNotification[];
  filter: NotificationFilter;
  titleOf: (n: AppNotification) => string;
  onOpen: (n: AppNotification) => void;
}

export function NotificationsFeed({ list, filter, titleOf, onOpen }: NotificationsFeedProps) {
  const groups = groupByDay(list);
  if (!groups.length)
    return (
      <StatePanel
        icon="bell"
        title={filter === 'unread' ? 'All caught up' : 'No notifications'}
        text="News about your tickets will show up here: assignments, comments, deadlines."
      />
    );
  return (
    <section className="panel" aria-label="Notifications">
      {groups.map(g => (
        <div key={g.label}>
          <h2 className="daygrp">{g.label}</h2>
          {g.items.map(n => (
            <NotificationItem
              key={n.id}
              notification={n}
              ticketTitle={titleOf(n)}
              onOpen={onOpen}
            />
          ))}
        </div>
      ))}
    </section>
  );
}
