import type { AppNotification } from '@/shared/api/notifications/notification';
import { StatePanel } from '@/shared/ui/state-views';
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
        title={filter === 'unread' ? 'Всё прочитано' : 'Уведомлений нет'}
        text="Здесь появятся новости по вашим заявкам: назначения, комментарии, сроки."
      />
    );
  return (
    <section className="panel" aria-label="Уведомления">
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
