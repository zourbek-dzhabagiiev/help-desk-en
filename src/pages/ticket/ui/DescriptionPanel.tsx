import { Icon, Panel } from '@/shared/ui';
import type { Ticket } from '@/entities/ticket';

/* Description and outcome: work done, cancellation reason, the requester’s rating */
export function DescriptionPanel({ ticket: t }: { ticket: Ticket }) {
  return (
    <Panel title="Description">
      <div className="pb stack">
        {!t.detail ? (
          <p className="muted">Loading the description…</p>
        ) : (
          <p className="desc">
            {t.description || (
              <span className="muted">The requester didn’t add a description.</span>
            )}
          </p>
        )}
        {t.location_detail && <p className="small muted">Location: “{t.location_detail}”</p>}
        {t.resolution && (
          <div className="note ok">
            <Icon name="circle-check" />
            <span>
              <b>Work done.</b> {t.resolution}
            </span>
          </div>
        )}
        {t.cancel_reason && (
          <div className="note bad">
            <Icon name="ban" />
            <span>
              <b>Canceled.</b> {t.cancel_reason}
            </span>
          </div>
        )}
        {t.rating && (
          <div className="note info">
            <Icon name="star" />
            <span>
              <b>Rating: {t.rating} out of 5.</b> {t.rating_comment}
            </span>
          </div>
        )}
      </div>
    </Panel>
  );
}
