import type { Comment } from '@/entities/ticket';
import type { TicketId } from '@/shared/config';

/* The requester doesn’t see internal comments */
export const visibleComments = (comments: readonly Comment[], staff: boolean): Comment[] =>
  comments.filter(c => staff || !c.internal);

/* The comment draft key in ui-prefs is the ticket id */
export const commentDraftKey = (ticketId: TicketId): string => String(ticketId);

export const isSendable = (text: string): boolean => text.trim().length > 0;

export const isSubmitShortcut = (e: { key: string; ctrlKey: boolean; metaKey: boolean }): boolean =>
  e.key === 'Enter' && (e.ctrlKey || e.metaKey);
