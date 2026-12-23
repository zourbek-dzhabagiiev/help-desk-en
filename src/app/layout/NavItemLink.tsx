import { Link } from 'react-router-dom';
import { Icon, Pill } from '@/shared/ui';
import type { NavItem } from './nav';

interface NavItemLinkProps {
  item: NavItem;
  current: boolean;
  pill: 'nav-pill' | 'tab-pill';
  /* How many users are pending approval: the number above the “Users” icon */
  badge?: number;
}

export function NavItemLink({ item, current, pill, badge }: NavItemLinkProps) {
  return (
    <Link
      className="nav"
      to={item.path}
      aria-current={current ? 'page' : undefined}
      title={item.label}
    >
      {current && <Pill name={pill} />}
      <Icon name={item.icon} />
      <span className="nav-l">{item.label}</span>
      {badge ? (
        <span className="badge" aria-label={`${badge} pending approval`}>
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
