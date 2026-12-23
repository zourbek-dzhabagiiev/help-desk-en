import { useState } from 'react';
import { useToast, useFailToast } from '@/shared/ui';
import type { AttachmentKind } from '@/shared/config';
import {
  type Ticket,
  useUploadAttachments,
  selectFiles,
  uploadedText,
  uploadingText,
} from '@/entities/ticket';

/* Validation, one-by-one upload and messages: file errors stay under the list,
   a general failure goes into a toast */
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
