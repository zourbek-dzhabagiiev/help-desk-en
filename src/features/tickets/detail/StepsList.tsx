import { when } from '@/domain/format';
import type { Status } from '@/domain/constants/statuses';
import type { StepView } from './ticket-view';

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
