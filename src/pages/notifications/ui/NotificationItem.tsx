import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import { ago } from '@/shared/lib/format/format';
import type { AppNotification } from '@/shared/api/notifications/notification';
import { notificationIcon, notificationText } from '../model/copy';

interface NotificationItemProps {
  notification: AppNotification;
  /* Название заявки из списка; пока список не загрузился, подходит текст из самого уведомления */
  ticketTitle: string;
  onOpen: (n: AppNotification) => void;
}

export function NotificationItem({ notification: n, ticketTitle, onOpen }: NotificationItemProps) {
  const body = (
    <>
      <span className="ni">
        <Icon name={notificationIcon(n.type)} size="s" />
      </span>
      <span className="nx">
        {!n.read && <span className="sr-only">Непрочитанное. </span>}
        {notificationText(n)}
        {ticketTitle ? `: «${ticketTitle}»` : ''}
      </span>
      {n.read ? <span /> : <span className="dot" aria-hidden="true" />}
      <span className="nm">
        <span className="num">{n.number}</span>, {ago(n.at)}
      </span>
    </>
  );
  const className = n.read ? 'nt' : 'nt unread';
  if (n.ticket === null) return <div className={className}>{body}</div>;
  return (
    <Link className={className} to={`/t/${n.ticket}`} onClick={() => onOpen(n)}>
      {body}
    </Link>
  );
}
