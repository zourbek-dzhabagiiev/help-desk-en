import { useState } from 'react';
import { useToast } from '@/components/toast-context';
import { useFailToast } from '@/components/use-fail-toast';
import type { AttachmentKind } from '@/domain/constants/tickets';
import type { Ticket } from '@/domain/types';
import { useUploadAttachments } from '@/state/mutations/ticket-extras';
import { selectFiles, uploadedText, uploadingText } from './attachments';

/* Проверка, загрузка по одному и сообщения: ошибки файлов остаются под списком,
   общий сбой уходит в тост */
export function useAddFiles(ticket: Ticket, kind: AttachmentKind | null) {
  const [problems, setProblems] = useState<string[]>([]);
  const upload = useUploadAttachments();
  const toast = useToast();
  const failToast = useFailToast();

  const add = async (files: File[]) => {
    if (!kind || upload.isPending) return;
    const { accepted, problems: rejected } = selectFiles(files, ticket.attachments.length);
    setProblems(rejected);
    if (!accepted.length) return;

    toast(uploadingText(accepted.length));
    try {
      const failed = await upload.mutateAsync({
        id: ticket.id,
        kind,
        files: accepted.map(file => ({ file, name: file.name })),
      });
      setProblems([...rejected, ...failed]);
      const good = accepted.length - failed.length;
      if (good) toast(uploadedText(good));
    } catch (error) {
      failToast(error);
    }
  };

  return { add, problems, busy: upload.isPending };
}
