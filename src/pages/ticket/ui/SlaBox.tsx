import { when } from '@/shared/lib/format/format';
import type { SlaBoxView } from '../model/ticket-view';

export function SlaBox({ label, part }: SlaBoxView) {
  return (
    <div className={`sla ${part.cls ?? ''}`}>
      <span className="k">
        {label}
        {part.due && (
          <>
            {' '}
            · до <span className="num">{when(part.due)}</span>
          </>
        )}
      </span>
      <span className="v">{part.text}</span>
    </div>
  );
}
