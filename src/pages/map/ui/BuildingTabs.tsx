import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useFlip } from '@/shared/lib/hooks';
import { BUILDINGS, type Building } from '@/shared/config';

interface BuildingTabsProps {
  current: Building;
  counts: Readonly<Record<Building, number>>;
}

/* Building switcher made of links: the choice lives in the URL, so this is navigation, not radio buttons */
export function BuildingTabs({ current, counts }: BuildingTabsProps) {
  const lens = useFlip<HTMLSpanElement>('seg-map');
  const keys = Object.keys(BUILDINGS) as Building[];
  const vars = { '--n': keys.length, '--i': keys.indexOf(current) } as CSSProperties;
  return (
    <div className="seg" role="group" aria-label="Building" style={vars}>
      <span ref={lens} className="lens" />
      {keys.map(key => (
        <Link key={key} to={`?b=${key}`} aria-current={key === current ? 'page' : undefined}>
          {BUILDINGS[key]} <span className="num muted">{counts[key]}</span>
        </Link>
      ))}
    </div>
  );
}

export function Legend({ allTickets }: { allTickets: boolean }) {
  return (
    <p className="mlegend">
      <span>
        <i className="bad" />
        Has overdue tickets
      </span>
      <span>
        <i className="has" />
        Has {allTickets ? '' : 'your '}open tickets
      </span>
      <span>
        <i />
        No tickets
      </span>
    </p>
  );
}
