import { STATUS } from '@/shared/config/statuses';
import { when } from '@/shared/lib/format/format';
import type { HistoryEvent } from '@/entities/ticket/model/ticket';
import type { IconName } from '@/shared/ui/icon-names';

/* Кусок строки об изменении: зачёркнутое старое, выделенное новое, номер заявки или обычный текст */
export interface ChangePart {
  kind: 'old' | 'new' | 'num' | 'text';
  text: string;
}

export interface JournalEntry {
  id: number;
  icon: IconName;
  /* null — событие системы: подпись идёт одной жирной строкой */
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
      return { text: 'создал(а) заявку', change: [] };
    case 'status_changed':
      return {
        text: 'сменил(а) статус',
        change: fromTo(e.old ? statusLabel(e.old) : null, statusLabel(e.new)),
      };
    case 'assignee_changed':
      return e.new
        ? { text: 'назначил(а) исполнителя', change: part('new', e.new) }
        : { text: 'снят исполнитель', change: part('old', e.old) };
    case 'comment_added':
      return {
        text: e.internal ? 'оставил(а) служебный комментарий' : 'оставил(а) комментарий',
        change: [],
      };
    case 'attachment_added':
      return { text: 'добавил(а) файл', change: part('text', e.new) };
    case 'attachment_deleted':
      return { text: 'удалил(а) файл', change: part('old', e.old) };
    case 'deadline_changed':
      return {
        text: `пересчитан ${e.fieldCode === 'due_at' ? 'срок выполнения' : 'срок реакции'}`,
        change: fromTo(e.old ? when(e.old) : null, e.new ? when(e.new) : ''),
      };
    case 'field_changed':
      return {
        text: `изменил(а) поле «${e.field ?? ''}»`,
        change: [
          ...part('old', e.old || '—'),
          ...part('text', ' → '),
          ...part('new', e.new || '—'),
        ],
      };
    case 'link_added':
      return { text: 'связал(а) с заявкой', change: part('num', e.new) };
    case 'sla_breached':
      return {
        text:
          (e.fieldCode || e.field) === 'reaction_due_at'
            ? 'Срок реакции нарушен'
            : 'Срок выполнения нарушен',
        change: [],
      };
  }
}

/* Журнал показывает новые события сверху; служебные — только сотрудникам */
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
