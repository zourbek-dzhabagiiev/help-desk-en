import { Icon } from '@/shared/ui/Icon';
import type { Ticket } from '../model/ticket';
import { dueView } from '../model/due';

export function DueCell({ ticket }: { ticket: Ticket }) {
  const { tone, icon, text } = dueView(ticket);
  return (
    <span className={`due ${tone}`}>
      <Icon name={icon} size="s" />
      <span>{text}</span>
    </span>
  );
}
