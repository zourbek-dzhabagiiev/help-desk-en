import type { CreateTicketBody } from '@/shared/api';
import type { CategoryId } from '@/shared/config';

export interface NewTicket {
  title: string;
  description: string;
  location: number;
  location_detail?: string;
  /* -1 is the virtual “Other”: the server gets null */
  category?: CategoryId | null;
}

export const createTicketBody = (d: NewTicket): CreateTicketBody => ({
  title: d.title,
  description: d.description,
  location: d.location,
  location_detail: d.location_detail || '',
  category: d.category && d.category !== -1 ? d.category : null,
});
