import type { IconName } from '@/components/icon-names';
import { dueLine, type DueLine } from '@/domain/sla';
import type { Ticket } from '@/domain/types';

export interface DueView {
  tone: string;
  icon: IconName;
  text: string;
}

const ICONS: Record<string, IconName> = {
  bad: 'circle-alert',
  warn: 'clock',
  ok: 'clock',
};

/* «Выполнение: осталось 3 ч» — подпись срока строчными, чтобы читалась одной фразой */
export function dueText({ k, text }: DueLine): string {
  return k ? `${k}: ${text.charAt(0).toLowerCase()}${text.slice(1)}` : text;
}

export function dueView(t: Ticket): DueView {
  const line = dueLine(t);
  const tone = line.cls || 'calm';
  return { tone, icon: ICONS[tone] ?? 'check', text: dueText(line) };
}
