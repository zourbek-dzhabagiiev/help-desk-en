import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Panel } from '@/shared/ui/Panel';
import { Tabs, type TabItem } from '@/shared/ui/Tabs';
import { tabPanelProps } from '@/shared/ui/tab-ids';
import { isTerminal } from '@/shared/config/statuses';
import { can } from '@/entities/user/model/roles';
import { canComment } from '@/entities/ticket/model/permissions';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { useDirectory } from '@/entities/user/api/use-directory';
import { Chat } from './Chat';
import { visibleComments } from '../model/comments';
import { Composer } from './Composer';
import { Journal } from './Journal';
import { journalEntries } from '../model/journal';

type DiscussionTab = 'chat' | 'log';

const ID_BASE = 'ticket-discussion';

/* Вкладка хранится в адресе (?tab=log), как раньше: по ссылке открывается нужная */
function useDiscussionTab(): [DiscussionTab, (tab: DiscussionTab) => void] {
  const [params, setParams] = useSearchParams();
  const tab: DiscussionTab = params.get('tab') === 'log' ? 'log' : 'chat';
  const select = (next: DiscussionTab) => {
    const copy = new URLSearchParams(params);
    if (next === 'log') copy.set('tab', 'log');
    else copy.delete('tab');
    setParams(copy, { replace: true });
  };
  return [tab, select];
}

export function DiscussionPanel({ ticket, me }: { ticket: Ticket; me: Me }) {
  const directory = useDirectory();
  const [tab, select] = useDiscussionTab();
  const staff = can.staff(me);
  const comments = useMemo(() => visibleComments(ticket.comments, staff), [ticket.comments, staff]);
  const entries = useMemo(
    () =>
      journalEntries(ticket.history, staff, e =>
        e.actor === null ? '' : (directory[String(e.actor)]?.name ?? 'Пользователь'),
      ),
    [ticket.history, staff, directory],
  );
  const items: TabItem<DiscussionTab>[] = [
    { id: 'chat', label: 'Обсуждение', icon: 'message-square', count: comments.length },
    { id: 'log', label: 'Журнал', icon: 'history' },
  ];

  return (
    <Panel label="Обсуждение и журнал">
      <div className="ph">
        <Tabs
          items={items}
          value={tab}
          onChange={select}
          label="Обсуждение и журнал"
          idBase={ID_BASE}
          flip="tabs-tk"
        />
      </div>
      <div className="pb" {...tabPanelProps(ID_BASE, tab)}>
        {tab === 'log' ? (
          <Journal entries={entries} />
        ) : (
          <>
            <Chat comments={comments} directory={directory} meId={me.id} />
            {canComment(ticket, me) ? (
              <Composer key={ticket.id} ticket={ticket} staff={staff} />
            ) : (
              <p className="hint mt-12">
                {isTerminal(ticket)
                  ? 'Заявка закрыта, обсуждение только для чтения.'
                  : 'Комментировать могут заявитель, исполнитель и диспетчер.'}
              </p>
            )}
          </>
        )}
      </div>
    </Panel>
  );
}
