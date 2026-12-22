import { LinkTabs } from '@/shared/ui/LinkTabs';
import { Panel } from '@/shared/ui/Panel';
import { can, isAdmin } from '@/domain/permissions';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/domain/types';
import { Page } from '@/shared/ui/page/Page';
import { useDirectory } from '@/state/queries/directory';
import type { Refs } from '@/state/queries/refs-data';
import { useUsers } from '@/state/queries/users';
import { ExecMoveDialog } from '../exec/ExecMoveDialog';
import { FiltersPanel } from './FiltersPanel';
import { ListBody } from './ListBody';
import { useExecMoves } from '../exec/use-exec-moves';
import { useTicketList } from './use-ticket-list';

interface TicketsViewProps {
  me: Me;
  tickets: readonly Ticket[];
  refs: Refs;
}

/* Кнопка «Сбросить» исчезает вместе с фильтрами, поэтому фокус переводим на текущую подборку */
const focusCurrentTab = () => document.querySelector<HTMLElement>('.tab[aria-current]')?.focus();

const tabItems = (list: ReturnType<typeof useTicketList>) =>
  list.views.map((v, i) => ({
    to: `/tickets?view=${v.id}`,
    label: v.label,
    count: list.counts[i],
    current: v.id === list.view.id,
  }));

export function TicketsView({ me, tickets, refs }: TicketsViewProps) {
  const list = useTicketList(me, tickets, refs);
  const directory = useDirectory();
  const users = useUsers();
  const moves = useExecMoves();
  const reset = () => {
    list.reset();
    focusCurrentTab();
  };
  const { query } = list;

  /* Полный список пользователей отдаётся только администратору — ему же нужен фильтр по исполнителю */
  const executors = isAdmin(me)
    ? (users.data ?? []).filter(u => u.roles.includes('executor'))
    : null;

  return (
    <Page title="Заявки" sub={query.q ? `Поиск: «${query.q}»` : undefined}>
      <LinkTabs label="Подборки" flip="tabs-list" items={tabItems(list)} />
      <Panel label="Список заявок">
        <FiltersPanel
          query={query}
          rootCategories={list.rootCategories}
          executors={executors}
          showPriority={can.priority(me)}
          filtered={list.filtered}
          onChange={list.setFilter}
          onReset={reset}
        />
        <ListBody
          list={list}
          onReset={reset}
          me={me}
          refs={refs}
          moves={moves}
          directory={directory}
        />
      </Panel>
      {moves.pending && <ExecMoveDialog {...moves.pending} onClose={moves.closeDialog} />}
    </Page>
  );
}
