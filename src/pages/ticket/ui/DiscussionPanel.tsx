import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Panel, Tabs, type TabItem, tabPanelProps } from '@/shared/ui';
import { isTerminal } from '@/shared/config';
import { can, useDirectory } from '@/entities/user';
import { canComment, type Ticket } from '@/entities/ticket';
import type { Me } from '@/shared/auth';
import { Chat } from './Chat';
import { visibleComments } from '../model/comments';
import { Composer } from './Composer';
import { Journal } from './Journal';
import { journalEntries } from '../model/journal';

type DiscussionTab = 'chat' | 'log';

const ID_BASE = 'ticket-discussion';

/* The tab is kept in the URL (?tab=log), as before: a link opens the right one */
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
        e.actor === null ? '' : (directory[String(e.actor)]?.name ?? 'User'),
      ),
    [ticket.history, staff, directory],
  );
  const items: TabItem<DiscussionTab>[] = [
    { id: 'chat', label: 'Discussion', icon: 'message-square', count: comments.length },
    { id: 'log', label: 'History', icon: 'history' },
  ];

  return (
    <Panel label="Discussion and history">
      <div className="ph">
        <Tabs
          items={items}
          value={tab}
          onChange={select}
          label="Discussion and history"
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
                  ? 'The ticket is closed, the discussion is read-only.'
                  : 'The requester, the technician and the dispatcher can comment.'}
              </p>
            )}
          </>
        )}
      </div>
    </Panel>
  );
}
