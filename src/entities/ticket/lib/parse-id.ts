import type { TicketId } from '@/shared/config';

/* A URL like #/t/12abc or #/t/0 points to no ticket */
export function parseTicketId(raw: string | undefined): TicketId | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
