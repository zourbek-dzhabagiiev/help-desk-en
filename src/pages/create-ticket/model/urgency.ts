import { PRIORITY, type Priority } from '@/shared/config';
import { plural } from '@/shared/lib/format';

export const URGENCY: readonly { value: Priority; label: string; hint: string }[] = [
  { value: 'low', label: 'Not urgent', hint: 'Can wait until later this week' },
  { value: 'normal', label: 'Normal', hint: 'Annoying but manageable' },
  { value: 'high', label: 'Disrupting work', hint: 'Needed today' },
  {
    value: 'critical',
    label: 'Dangerous',
    hint: 'Sparking, leaking, or a risk to people or equipment',
  },
];

const hours = (n: number, one: string, few: string, many: string) =>
  `${n} ${plural(n, one, few, many)}`;

/* Deadlines by urgency: response and resolution in hours */
export function slaSummary(priority: Priority): { react: string; done: string } {
  const [react, done] = PRIORITY[priority].sla;
  return {
    react: hours(react, 'hour', 'hours', 'hours'),
    done: hours(done, 'hour', 'hours', 'hours'),
  };
}
