import { STATUS } from '@/shared/config';
import { when } from '@/shared/lib/format';
import type { HistoryEvent } from '@/entities/ticket';
import type { IconName } from '@/shared/ui';

/* A piece of a change line: struck-through old, highlighted new, ticket number or plain text */
export interface ChangePart {
  kind: 'old' | 'new' | 'num' | 'text';
  text: string;
}

export interface JournalEntry {
  id: number;
  icon: IconName;
  /* null means a system event: the caption is a single bold line */
  actor: string | null;
  text: string;
  change: ChangePart[];
  comment: string | null;
  at: string;
}

const ICONS: Record<HistoryEvent['action'], IconName> = {
  created: 'sparkles',
  status_changed: 'flag',
  assignee_changed: 'user',
  comment_added: 'message-square',
  attachment_added: 'paperclip',
  attachment_deleted: 'trash-2',
  field_changed: 'pencil',
  link_added: 'link',
  sla_breached: 'triangle-alert',
  deadline_changed: 'clock',
};

const statusLabel = (v: string | null): string => {
  const label = (STATUS as Record<string, string>)[v ?? ''];
  return label ?? v ?? '';
};

const part = (kind: ChangePart['kind'], text: string | null | undefined): ChangePart[] =>
  text === null || text === undefined ? [] : [{ kind, text }];

const fromTo = (old: string | null, now: string | null): ChangePart[] => [
  ...(old ? [...part('old', old), ...part('text', ' → ')] : []),
  ...part('new', now),
];

function describe(e: HistoryEvent): { text: string; change: ChangePart[] } {
  switch (e.action) {
    case 'created':
      return { text: 'created the ticket', change: [] };
    case 'status_changed':
      return {
        text: 'changed the status',
        change: fromTo(e.old ? statusLabel(e.old) : null, statusLabel(e.new)),
      };
    case 'assignee_changed':
      return e.new
        ? { text: 'assigned a technician', change: part('new', e.new) }
        : { text: 'removed the technician', change: part('old', e.old) };
    case 'comment_added':
      return {
        text: e.internal ? 'left an internal comment' : 'left a comment',
        change: [],
      };
    case 'attachment_added':
      return { text: 'added a file', change: part('text', e.new) };
    case 'attachment_deleted':
      return { text: 'deleted a file', change: part('old', e.old) };
    case 'deadline_changed':
      return {
        text: `recalculated the ${e.fieldCode === 'due_at' ? 'resolution' : 'response'} deadline`,
        change: fromTo(e.old ? when(e.old) : null, e.new ? when(e.new) : ''),
      };
    case 'field_changed':
      return {
        text: `changed the “${e.field ?? ''}” field`,
        change: [
          ...part('old', e.old || '—'),
          ...part('text', ' → '),
          ...part('new', e.new || '—'),
        ],
      };
    case 'link_added':
      return { text: 'linked to ticket', change: part('num', e.new) };
    case 'sla_breached':
      return {
        text:
          (e.fieldCode || e.field) === 'reaction_due_at'
            ? 'Response deadline missed'
            : 'Resolution deadline missed',
        change: [],
      };
  }
}

/* History shows new events on top; internal ones are for staff only */
export function journalEntries(
  history: readonly HistoryEvent[],
  staff: boolean,
  userName: (e: HistoryEvent) => string,
): JournalEntry[] {
  return history
    .filter(e => staff || !e.internal)
    .map(e => ({
      id: e.id,
      icon: ICONS[e.action] ?? 'flag',
      actor: e.actor === null ? null : userName(e),
      ...describe(e),
      comment: e.comment,
      at: e.at,
    }))
    .reverse();
}
