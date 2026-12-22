import { when } from '@/shared/lib/format/format';
import type { Status } from '@/shared/config/statuses';
import type { StepView } from '../model/ticket-view';

interface StepsListProps {
  steps: readonly StepView[];
  status: Status;
}

export function StepsList({ steps, status }: StepsListProps) {
  return (
    <ol className={status === 'cancelled' ? 'steps cancel' : 'steps'} aria-label="Этапы">
      {steps.map(step => (
        <li
          key={step.status}
          className={step.state === 'next' ? undefined : step.state}
          aria-current={step.state === 'cur' ? 'step' : undefined}
        >
          {step.label}
          {step.at && <span className="when">{when(step.at)}</span>}
        </li>
      ))}
    </ol>
  );
}
