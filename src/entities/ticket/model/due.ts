import type { IconName } from '@/shared/ui';
import { dueLine, type DueLine } from './sla';
import type { Ticket } from './ticket';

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

/* “Resolution: 3h left”: the deadline text starts lowercase so it reads as one phrase */
export function dueText({ k, text }: DueLine): string {
  if (!k) return text;
  /* Non-breaking spaces: a narrow column may wrap only after the colon */
  const rest = `${text.charAt(0).toLowerCase()}${text.slice(1)}`.replaceAll(' ', '\u00a0');
  return `${k}: ${rest}`;
}

export function dueView(t: Ticket): DueView {
  const line = dueLine(t);
  const tone = line.cls || 'calm';
  return { tone, icon: ICONS[tone] ?? 'check', text: dueText(line) };
}
