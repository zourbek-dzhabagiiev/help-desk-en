import type { CSSProperties } from 'react';
import { categoryColorKey, OTHER_CATEGORY_ID, type Category } from '@/entities/ticket';
import { barWidth, type BarRow } from '../model/rows';

interface BarListProps {
  rows: readonly BarRow[];
  /* Reference data is needed only by category bars, for the color */
  categories?: readonly Category[];
}

function rowStyle(row: BarRow, categories: readonly Category[]): CSSProperties | undefined {
  if (!row.category) return undefined;
  const id = categories.find(c => c.name === row.category)?.id ?? OTHER_CATEGORY_ID;
  return { '--cc': `var(--cat-${categoryColorKey(categories, id)})` } as CSSProperties;
}

export function BarList({ rows, categories = [] }: BarListProps) {
  const max = Math.max(1, ...rows.map(r => r.value));
  return (
    <div className="pb bars">
      {rows.length === 0 && <p className="small muted">No tickets in this period.</p>}
      {rows.map(row => (
        <div
          key={row.key}
          className={row.category ? 'bar cc' : 'bar'}
          style={rowStyle(row, categories)}
        >
          <span>
            {row.label}
            {row.note && <span className="muted"> · {row.note}</span>}
          </span>
          <span className="num">{row.value}</span>
          <span className="track">
            <span
              className={`fill ${row.tone ?? ''}`}
              style={{ width: `${barWidth(row.value, max)}%` }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
