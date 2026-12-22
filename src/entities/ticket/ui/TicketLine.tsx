import type { Ticket } from '../model/ticket';

export function TicketLine({ ticket, extra }: { ticket: Ticket; extra?: string }) {
  return (
    <p className="small">
      {ticket.number}: {ticket.title}
      {extra ? ` · ${extra}` : ''}
    </p>
  );
}
