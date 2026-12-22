import { canSee } from '@/entities/ticket/model/permissions';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';

/* Номер заявки можно ввести целиком или только цифрами без нулей: «42» найдёт «…-00042» */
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

/* Куда вести после поиска: в карточку найденной заявки или в список с фильтром */
export function searchTarget(tickets: readonly Ticket[], query: string, me: Me): string {
  const q = query.trim();
  const found = findTicketByQuery(tickets, q, me);
  return found ? `/t/${found.id}` : `/tickets?q=${encodeURIComponent(q)}`;
}
