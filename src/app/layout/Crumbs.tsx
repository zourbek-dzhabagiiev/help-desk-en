import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type Crumb } from '@/shared/ui';

export function Crumbs({ items }: { items: readonly Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumbs">
      {items.map((c, i) => (
        <Fragment key={`${c.label}-${i}`}>
          {i > 0 && <Icon name="chevron-right" size="s" />}
          {c.to ? (
            <Link to={c.to}>
              <Icon name="chevron-left" size="s" />
              <span>{c.label}</span>
            </Link>
          ) : (
            <span className={c.num ? 'num' : undefined}>{c.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
