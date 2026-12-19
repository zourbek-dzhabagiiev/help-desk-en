import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { LinkTabs } from '@/components/LinkTabs';
import type { NotificationFilter } from './group';

interface NotificationsBarProps {
  total: number;
  unread: number;
  filter: NotificationFilter;
  readingAll: boolean;
  onReadAll: () => void;
}

export function NotificationsBar({
  total,
  unread,
  filter,
  readingAll,
  onReadAll,
}: NotificationsBarProps) {
  return (
    <div className="row-flex">
      <LinkTabs
        label="Фильтр"
        flip="tabs-n"
        items={[
          { to: '/notifications', label: 'Все', count: total, current: filter === 'all' },
          {
            to: '/notifications?f=unread',
            label: 'Непрочитанные',
            count: unread,
            current: filter === 'unread',
          },
        ]}
      />
      <span style={{ marginLeft: 'auto' }} className="row-flex">
        {unread > 0 && (
          <button type="button" className="btn sm" disabled={readingAll} onClick={onReadAll}>
            <Icon name="check" size="s" />
            Прочитать все
          </button>
        )}
        <Link className="btn sm ghost" to="/profile#notify">
          <Icon name="sliders-horizontal" size="s" />
          Настроить
        </Link>
      </span>
    </div>
  );
}
