import { canSee, type Ticket } from '@/entities/ticket';
import type { Me } from '@/shared/auth';

/* The ticket number can be typed in full or as digits without zeros: “42” finds “…-00042” */
export function findTicketByQuery(
  tickets: readonly Ticket[],
  query: string,
  me: Me,
): Ticket | undefined {
  const q = query.trim();
  if (!q) return undefined;
  const suffix = `-${q.padStart(5, '0')}`;
  return tickets.find(t => (t.number === q || t.number.endsWith(suffix)) && canSee(t, me));
}

/* Where search leads: to the found ticket, or to the list filtered by the query */
export function searchTarget(tickets: readonly Ticket[], query: string, me: Me): string {
  const q = query.trim();
  const found = findTicketByQuery(tickets, q, me);
  return found ? `/t/${found.id}` : `/tickets?q=${encodeURIComponent(q)}`;
}
