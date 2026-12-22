import { ATTACHMENT_KIND, type AttachmentKind } from '@/shared/config/tickets';
import { LIMITS } from '@/shared/config/limits';
import { plural } from '@/shared/lib/format/format';
import { fileProblem } from '@/domain/files';
import type { Attachment } from '@/domain/types';

export interface AttachmentGroup {
  kind: AttachmentKind;
  label: string;
  items: Attachment[];
}

const KIND_ORDER = Object.keys(ATTACHMENT_KIND) as AttachmentKind[];

/* Группы по виду файла в порядке «до», «после», документы; пустые не показываем */
export function groupAttachments(list: readonly Attachment[]): AttachmentGroup[] {
  return KIND_ORDER.map(kind => ({
    kind,
    label: ATTACHMENT_KIND[kind],
    items: list.filter(a => a.kind === kind),
  })).filter(g => g.items.length > 0);
}

export type PreviewKind = 'image' | 'video' | 'pdf' | 'other';

/* HEIC браузер не показывает: для него остаётся значок, а не миниатюра */
export function previewKind(type: string): PreviewKind {
  if (type.startsWith('image/') && !/heic/.test(type)) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type === 'application/pdf') return 'pdf';
  return 'other';
}

interface Candidate {
  name: string;
  type: string;
  size: number;
}

export interface FileSelection<T extends Candidate> {
  accepted: T[];
  problems: string[];
}

/* Отбор файлов под лимиты: формат и размер — по файлу, число — по заявке в целом */
export function selectFiles<T extends Candidate>(
  files: readonly T[],
  existing: number,
): FileSelection<T> {
  const accepted: T[] = [];
  const problems: string[] = [];
  for (const file of files) {
    const problem = fileProblem(file);
    if (problem) {
      problems.push(problem);
    } else if (existing + accepted.length >= LIMITS.maxFilesPerTicket) {
      problems.push(`Не больше ${LIMITS.maxFilesPerTicket} файлов в заявке.`);
      break;
    } else {
      accepted.push(file);
    }
  }
  return { accepted, problems };
}

export const uploadingText = (n: number): string =>
  `Загружаем ${n} ${plural(n, 'файл', 'файла', 'файлов')}…`;

export const uploadedText = (n: number): string =>
  `${n} ${plural(n, 'файл добавлен', 'файла добавлено', 'файлов добавлено')}`;
