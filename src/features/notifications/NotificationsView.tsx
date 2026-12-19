import { useSearchParams } from 'react-router-dom';
import { useToast } from '@/components/toast-context';
import { useFailToast } from '@/components/use-fail-toast';
import { plural } from '@/domain/format';
import type { AppNotification, Ticket } from '@/domain/types';
import { Page } from '@/layout/Page';
import { useMarkAllRead, useMarkRead } from '@/state/mutations/notifications';
import { applyFilter, parseFilter } from './group';
import { NotificationsBar } from './NotificationsBar';
import { NotificationsFeed } from './NotificationsFeed';

interface NotificationsViewProps {
  list: readonly AppNotification[];
  tickets: readonly Ticket[];
}

function subtitle(unread: number): string {
  if (!unread) return 'Всё прочитано';
  return `${unread} ${plural(unread, 'непрочитанное', 'непрочитанных', 'непрочитанных')}`;
}

export function NotificationsView({ list, tickets }: NotificationsViewProps) {
  const [params] = useSearchParams();
  const filter = parseFilter(params.get('f'));
  const toast = useToast();
  const failToast = useFailToast();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const unread = list.filter(n => !n.read).length;

  const titleOf = (n: AppNotification) => tickets.find(t => t.id === n.ticket)?.title ?? n.body;
  const open = (n: AppNotification) => {
    if (!n.read) markRead.mutate(n.id);
  };
  const readAll = () =>
    markAll.mutate(undefined, {
      onSuccess: () => toast('Все уведомления прочитаны'),
      onError: failToast,
    });

  return (
    <Page title="Уведомления" sub={subtitle(unread)}>
      <NotificationsBar
        total={list.length}
        unread={unread}
        filter={filter}
        readingAll={markAll.isPending}
        onReadAll={readAll}
      />
      <NotificationsFeed
        list={applyFilter(list, filter)}
        filter={filter}
        titleOf={titleOf}
        onOpen={open}
      />
    </Page>
  );
}
