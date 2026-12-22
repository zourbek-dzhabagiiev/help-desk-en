import type { TicketId } from '@/shared/config/ids';

/* Адрес #/t/12abc или #/t/0 не ведёт ни на какую заявку */
export function parseTicketId(raw: string | undefined): TicketId | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
