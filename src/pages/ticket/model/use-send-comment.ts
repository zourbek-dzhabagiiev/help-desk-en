import { useToast, useFailToast } from '@/shared/ui';
import type { TicketId } from '@/shared/config';
import { useAddComment } from '@/entities/ticket';

/* Sends a comment: true means sent, false means the server refused (the error is already in a toast) */
export function useSendComment(id: TicketId) {
  const mutation = useAddComment();
  const toast = useToast();
  const failToast = useFailToast();

  const send = async (text: string, internal: boolean): Promise<boolean> => {
    try {
      await mutation.mutateAsync({ id, text, internal });
      toast('Comment sent');
      return true;
    } catch (error) {
      failToast(error);
      return false;
    }
  };
  return { send, pending: mutation.isPending };
}
