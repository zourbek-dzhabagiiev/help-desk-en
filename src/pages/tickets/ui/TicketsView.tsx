import { LinkTabs } from '@/shared/ui/LinkTabs';
import { Panel } from '@/shared/ui/Panel';
import { can, isAdmin } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { Page } from '@/shared/ui/page/Page';
import { useDirectory } from '@/entities/user/api/use-directory';
import type { Refs } from '@/entities/ticket/model/refs';
import { useUsers } from '@/entities/user/api/use-users';
import { ExecMoveDialog } from '@/features/ticket-actions/ui/ExecMoveDialog';
import { FiltersPanel } from './FiltersPanel';
import { ListBody } from './ListBody';
import { useExecMoves } from '@/features/ticket-actions/model/use-exec-moves';
import { useTicketList } from '../model/use-ticket-list';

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
