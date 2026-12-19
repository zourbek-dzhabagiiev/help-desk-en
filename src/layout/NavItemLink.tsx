import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { Pill } from '@/components/Pill';
import type { NavItem } from './nav';

interface NavItemLinkProps {
  item: NavItem;
  current: boolean;
  pill: 'nav-pill' | 'tab-pill';
  /* Сколько пользователей ждёт подтверждения: число над значком «Пользователи» */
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
        <span className="badge" aria-label={`${badge} ждут подтверждения`}>
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
