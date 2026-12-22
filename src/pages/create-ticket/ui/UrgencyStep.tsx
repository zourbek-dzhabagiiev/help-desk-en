import { Icon } from '@/shared/ui/Icon';
import type { Priority } from '@/shared/config/priority';
import { URGENCY, slaSummary } from '../model/urgency';

interface UrgencyStepProps {
  value: Priority;
  onChange: (value: Priority) => void;
}

export function UrgencyStep({ value, onChange }: UrgencyStepProps) {
  const sla = slaSummary(value);
  return (
    <>
      <div className="pick urgency" role="radiogroup" aria-label="Насколько срочно">
        {URGENCY.map(u => (
          <label key={u.value} className="pickc">
            <input
              type="radio"
              name="prio"
              value={u.value}
              checked={u.value === value}
              onChange={() => onChange(u.value)}
            />
            <b>{u.label}</b>
            <span />
            <small>{u.hint}</small>
          </label>
        ))}
      </div>
      <p className="note info">
        <Icon name="clock" />
        <span>
          Исполнителя назначат в течение <b className="num">{sla.react}</b>, выполнят за{' '}
          <b className="num">{sla.done}</b>.
        </span>
      </p>
    </>
  );
}
