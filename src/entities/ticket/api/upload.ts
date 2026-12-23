import { isApiError, uploadAttachment } from '@/shared/api';
import type { AttachmentKind, TicketId } from '@/shared/config';

export interface UploadItem {
  file: Blob;
  name: string;
}

type Upload = typeof uploadAttachment;

/* Files upload one by one; one failure doesn’t cancel the rest.
   Returns labels of the failed ones to show the user. */
export async function uploadAll(
  id: TicketId,
  kind: AttachmentKind,
  items: readonly UploadItem[],
  upload: Upload = uploadAttachment,
): Promise<string[]> {
  const failed: string[] = [];
  for (const { file, name } of items) {
    try {
      await upload(id, file, name, kind);
    } catch (e) {
      failed.push(`“${name}”: ${isApiError(e) ? e.text : 'couldn’t upload'}`);
    }
  }
  return failed;
}
