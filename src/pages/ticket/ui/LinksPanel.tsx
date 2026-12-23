import { Link } from 'react-router-dom';
import { Icon, Panel } from '@/shared/ui';
import { StatusChip, type Ticket } from '@/entities/ticket';
import { LINK_KIND } from '@/shared/config';

interface LinksPanelProps {
  ticket: Ticket;
  /* Tickets from the list: used to show the linked ticket’s subject and status */
  known: readonly Ticket[];
  onLink: () => void;
}

/* Visible to the administrator only */
export function LinksPanel({ ticket, known, onLink }: LinksPanelProps) {
  return (
    <Panel
      title="Linked tickets"
      action={
        <button type="button" className="btn sm" onClick={onLink}>
          <Icon name="link" size="s" />
          Link
        </button>
      }
    >
      <div className="rows">
        {ticket.links.length === 0 && <p className="pb small muted">No links.</p>}
        {ticket.links.map(link => {
          const other = known.find(t => t.id === link.target);
          return (
            <Link key={link.id} className="rowi" to={`/t/${link.target}`}>
              <span className="rowi-main">
                <span className="t">{other?.title || link.title || `Ticket ${link.number}`}</span>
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
