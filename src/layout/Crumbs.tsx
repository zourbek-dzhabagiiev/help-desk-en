import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import type { Crumb } from '@/shared/ui/page/page-meta';

export function Crumbs({ items }: { items: readonly Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Путь">
      {items.map((c, i) => (
        <Fragment key={`${c.label}-${i}`}>
          {i > 0 && <Icon name="chevron-right" size="s" />}
          {c.to ? (
            <Link to={c.to}>{c.label}</Link>
          ) : (
            <span className={c.num ? 'num' : undefined}>{c.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
