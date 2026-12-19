import { isApiError } from '@/api/errors';
import { uploadAttachment } from '@/api/endpoints/tickets';
import type { AttachmentKind } from '@/domain/constants/tickets';
import type { TicketId } from '@/domain/types';

export interface UploadItem {
  file: Blob;
  name: string;
}

type Upload = typeof uploadAttachment;

/* Файлы грузятся по одному; сбой одного не отменяет остальные.
   Возвращает подписи неудавшихся — для показа пользователю. */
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
      failed.push(`«${name}»: ${isApiError(e) ? e.text : 'не удалось загрузить'}`);
    }
  }
  return failed;
}
