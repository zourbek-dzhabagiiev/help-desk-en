import type { Comment, TicketId } from '@/domain/types';

/* Служебные комментарии заявитель не видит */
export const visibleComments = (comments: readonly Comment[], staff: boolean): Comment[] =>
  comments.filter(c => staff || !c.internal);

/* Ключ черновика комментария в ui-prefs — id заявки, как в прежнем коде */
export const commentDraftKey = (ticketId: TicketId): string => String(ticketId);

export const isSendable = (text: string): boolean => text.trim().length > 0;

export const isSubmitShortcut = (e: { key: string; ctrlKey: boolean; metaKey: boolean }): boolean =>
  e.key === 'Enter' && (e.ctrlKey || e.metaKey);
