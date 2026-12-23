import type { NewTicket } from '@/entities/ticket';
import type { NewDraft } from './draft';
import { resolveTitle } from './validate';

/* A draft with a category and a room selected */
export type ReadyDraft = NewDraft & { cat: number; loc: number };

export const isReady = (d: NewDraft): d is ReadyDraft => d.cat !== null && d.loc !== null;

/* Ticket body; createTicketBody turns “Other” (-1) into null */
export const buildNewTicket = (d: ReadyDraft, categoryName: string): NewTicket => ({
  title: resolveTitle(d.title, categoryName),
  description: d.desc.trim(),
  category: d.cat,
  location: d.loc,
  location_detail: d.detail.trim(),
});
