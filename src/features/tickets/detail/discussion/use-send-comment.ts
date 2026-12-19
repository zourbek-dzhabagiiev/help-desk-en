import { useToast } from '@/components/toast-context';
import { useFailToast } from '@/components/use-fail-toast';
import type { TicketId } from '@/domain/types';
import { useAddComment } from '@/state/mutations/ticket-actions';

/* Отправка комментария: true — отправлен, false — сервер отказал (ошибка уже показана тостом) */
export function useSendComment(id: TicketId) {
  const mutation = useAddComment();
  const toast = useToast();
  const failToast = useFailToast();

  const send = async (text: string, internal: boolean): Promise<boolean> => {
    try {
      await mutation.mutateAsync({ id, text, internal });
      toast('Комментарий отправлен');
      return true;
    } catch (error) {
      failToast(error);
      return false;
    }
  };
  return { send, pending: mutation.isPending };
}
