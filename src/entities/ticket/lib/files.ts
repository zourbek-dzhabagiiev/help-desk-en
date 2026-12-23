import { ACCEPT_TYPES, LIMITS } from '@/shared/config';

export const ACCEPT = ACCEPT_TYPES.join(',');

interface FileLike {
  name: string;
  type: string;
  size: number;
}

/* checks a file by the same rules as the server; an empty string means it’s fine */
export function fileProblem(f: FileLike): string {
  const isVideo = f.type.startsWith('video/');
  if (!(ACCEPT_TYPES as readonly string[]).includes(f.type))
    return `“${f.name}”: this format isn’t supported. Use photos, PDF, or MP4, MOV, or WebM video.`;
  const maxBytes = isVideo ? LIMITS.videoBytes : LIMITS.imageBytes;
  if (f.size > maxBytes) return `“${f.name}” is larger than ${maxBytes / 1e6} MB.`;
  return '';
}
