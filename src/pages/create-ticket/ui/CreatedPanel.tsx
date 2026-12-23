import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui';
import type { Ticket } from '@/entities/ticket';
import { slaSummary } from '../model/urgency';

/* The confirmation screen */
export function CreatedPanel({ ticket }: { ticket: Ticket }) {
  const sla = slaSummary(ticket.priority);
  const title = useRef<HTMLHeadingElement>(null);
  /* The submit button disappeared with the form: move focus to the result heading */
  useEffect(() => title.current?.focus(), []);
  return (
    <section className="panel state" aria-labelledby="created-title">
      <Icon name="circle-check" size="l" />
      <h2 id="created-title" ref={title} tabIndex={-1}>
        Ticket <span className="num">{ticket.number}</span> received
      </h2>
      <p>
        A technician will be assigned within {sla.react}. Work will be done within {sla.done}.
        You’ll be notified at every step.
      </p>
      <div className="row-flex">
        <Link className="btn pri" to={`/t/${ticket.id}`}>
          Open ticket
        </Link>
        <Link className="btn" to="/new">
          Create another
        </Link>
      </div>
    </section>
  );
}
