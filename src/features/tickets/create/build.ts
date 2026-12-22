import type { NewTicket } from '@/entities/ticket/api/bodies';
import type { NewDraft } from './draft';
import { resolveTitle } from './validate';

/* Черновик, в котором выбраны категория и помещение */
export type ReadyDraft = NewDraft & { cat: number; loc: number };

export const isReady = (d: NewDraft): d is ReadyDraft => d.cat !== null && d.loc !== null;

/* Тело заявки; «Другое» (-1) в null превращает createTicketBody */
export const buildNewTicket = (d: ReadyDraft, categoryName: string): NewTicket => ({
  title: resolveTitle(d.title, categoryName),
  description: d.desc.trim(),
  category: d.cat,
  location: d.loc,
  location_detail: d.detail.trim(),
});
