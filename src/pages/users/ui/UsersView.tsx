import { useMemo, useState } from 'react';
import { Icon } from '@/shared/ui/Icon';
import { LinkTabs } from '@/shared/ui/LinkTabs';
import { plural } from '@/shared/lib/format/format';
import { can } from '@/entities/user/model/roles';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { Page } from '@/shared/ui/page/Page';
import type { UserAction } from '../model/actions';
import { TAB_LABEL, tabCount, ticketCounts, USER_TABS } from '../model/filter';
import { UserDialog, type UserDialogKind } from './UserDialogs';
import { UsersEmpty } from './UsersEmpty';
import { UsersSearch } from './UsersSearch';
import { UsersTable } from './UsersTable';
import { useUsersList } from '../model/use-users-list';

interface UsersViewProps {
  users: readonly User[];
  tickets: readonly Ticket[];
  me: Me;
}

interface OpenDialog {
  kind: UserDialogKind;
  user: User;
}

const tabLink = (tab: string, q: string) => {
  const params = new URLSearchParams();
  if (tab !== 'all') params.set('tab', tab);
  if (q) params.set('q', q);
  const query = params.toString();
  return query ? `/users?${query}` : '/users';
};

export function UsersView({ users, tickets, me }: UsersViewProps) {
  const { tab, q, list, search } = useUsersList(users);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const admin = can.users(me);
  const counts = useMemo(() => ticketCounts(tickets), [tickets]);

  return (
    <Page
      title="Пользователи"
      sub={`${users.length} ${plural(users.length, 'аккаунт', 'аккаунта', 'аккаунтов')}`}
    >
      <div className="row-flex">
        <LinkTabs
          label="Подборки"
          flip="tabs-u"
          items={USER_TABS.map(t => ({
            to: tabLink(t, q),
            label: TAB_LABEL[t],
            count: tabCount(users, t),
            current: t === tab,
          }))}
        />
        <UsersSearch value={q} onSearch={search} />
      </div>
      {!admin && (
        <p className="note info">
          <Icon name="info" />
          <span>Подтверждать аккаунты, менять роли и блокировать может администратор.</span>
        </p>
      )}
      <section className="panel" aria-label="Пользователи">
        {list.length ? (
          <UsersTable
            users={list}
            me={me}
            isAdmin={admin}
            ticketCounts={counts}
            onAction={(kind: UserAction, user) => setDialog({ kind, user })}
          />
        ) : (
          <UsersEmpty tab={tab} searching={q !== ''} />
        )}
      </section>
      {dialog && <UserDialog {...dialog} onClose={() => setDialog(null)} />}
    </Page>
  );
}
