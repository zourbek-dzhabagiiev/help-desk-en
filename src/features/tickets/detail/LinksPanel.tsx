import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { Panel } from '@/components/Panel';
import { StatusChip } from '@/components/StatusChip';
import { LINK_KIND } from '@/domain/constants/tickets';
import type { Ticket } from '@/domain/types';

interface LinksPanelProps {
  ticket: Ticket;
  /* Заявки из списка: по ним показываем название и статус связанной заявки */
  known: readonly Ticket[];
  onLink: () => void;
}

/* Видна только администратору */
export function LinksPanel({ ticket, known, onLink }: LinksPanelProps) {
  return (
    <Panel
      title="Связанные заявки"
      action={
        <button type="button" className="btn sm" onClick={onLink}>
          <Icon name="link" size="s" />
          Связать
        </button>
      }
    >
      <div className="rows">
        {ticket.links.length === 0 && <p className="pb small muted">Связей нет.</p>}
        {ticket.links.map(link => {
          const other = known.find(t => t.id === link.target);
          return (
            <Link key={link.id} className="rowi" to={`/t/${link.target}`}>
              <span className="rowi-main">
                <span className="t">{other?.title || link.title || `Заявка ${link.number}`}</span>
                <span className="m">
                  <span className="num">{link.number || other?.number}</span>
                  {LINK_KIND[link.kind]}
                </span>
              </span>
              {other && <StatusChip status={other.status} />}
            </Link>
          );
        })}
      </div>
    </Panel>
  );
}
