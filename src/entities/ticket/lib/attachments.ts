import { ATTACHMENT_KIND, type AttachmentKind, LIMITS } from '@/shared/config';
import { plural } from '@/shared/lib/format';
import { fileProblem } from './files';
import type { Attachment } from '../model/ticket';

export interface AttachmentGroup {
  kind: AttachmentKind;
  label: string;
  items: Attachment[];
}

const KIND_ORDER = Object.keys(ATTACHMENT_KIND) as AttachmentKind[];

/* Groups by file kind: before, after, documents; empty ones are hidden */
export function groupAttachments(list: readonly Attachment[]): AttachmentGroup[] {
  return KIND_ORDER.map(kind => ({
    kind,
    label: ATTACHMENT_KIND[kind],
    items: list.filter(a => a.kind === kind),
  })).filter(g => g.items.length > 0);
}

export type PreviewKind = 'image' | 'video' | 'pdf' | 'other';

/* Browsers can’t display HEIC: it gets an icon instead of a thumbnail */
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

/* Picks files within limits: format and size per file, count per ticket */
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
      problems.push(`No more than ${LIMITS.maxFilesPerTicket} files per ticket.`);
      break;
    } else {
      accepted.push(file);
    }
  }
  return { accepted, problems };
}

export const uploadingText = (n: number): string =>
  `Uploading ${n} ${plural(n, 'file', 'files', 'files')}…`;

export const uploadedText = (n: number): string =>
  `${n} ${plural(n, 'file added', 'files added', 'files added')}`;
