import { Icon } from '@/components/Icon';
import type { Ticket } from '@/domain/types';
import { dueView } from './due';

export function DueCell({ ticket }: { ticket: Ticket }) {
  const { tone, icon, text } = dueView(ticket);
  return (
    <span className={`due ${tone}`}>
      <Icon name={icon} size="s" />
      <span>{text}</span>
    </span>
  );
}
