import { Icon } from '@/shared/ui/Icon';
import { when } from '@/shared/lib/format/format';
import type { JournalEntry, ChangePart } from '../model/journal';

function Change({ parts }: { parts: readonly ChangePart[] }) {
  return parts.map((p, i) => {
    if (p.kind === 'old') return <s key={i}>{p.text}</s>;
    if (p.kind === 'new') return <b key={i}>{p.text}</b>;
    if (p.kind === 'num')
      return (
        <span key={i} className="num">
          {p.text}
        </span>
      );
    return p.text;
  });
}

export function Journal({ entries }: { entries: readonly JournalEntry[] }) {
  if (!entries.length) return <p className="small muted">Записей пока нет.</p>;
  return (
    <ol>
      {entries.map(e => (
        <li key={e.id} className="ev">
          <span className="ei">
            <Icon name={e.icon} size="s" />
          </span>
          <span className="et">
            {e.actor ? (
              <>
                <b>{e.actor}</b> {e.text}
              </>
            ) : (
              <b>{e.text}</b>
            )}
          </span>
          {e.change.length > 0 && (
            <span className="ech">
              <Change parts={e.change} />
            </span>
          )}
          {e.comment && <span className="ech">«{e.comment}»</span>}
          <span className="em num">{when(e.at)}</span>
        </li>
      ))}
    </ol>
  );
}
