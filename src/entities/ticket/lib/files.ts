import { ACCEPT_TYPES } from '@/shared/config/tickets';
import { LIMITS } from '@/shared/config/limits';

export const ACCEPT = ACCEPT_TYPES.join(',');

interface FileLike {
  name: string;
  type: string;
  size: number;
}

/* проверка файла по тем же правилам, что и на сервере; пустая строка — файл подходит */
export function fileProblem(f: FileLike): string {
  const isVideo = f.type.startsWith('video/');
  if (!(ACCEPT_TYPES as readonly string[]).includes(f.type))
    return `«${f.name}»: такой формат не принимаем. Подойдут фото, PDF или видео MP4, MOV, WebM.`;
  const maxBytes = isVideo ? LIMITS.videoBytes : LIMITS.imageBytes;
  if (f.size > maxBytes) return `«${f.name}» больше ${maxBytes / 1e6} МБ.`;
  return '';
}
