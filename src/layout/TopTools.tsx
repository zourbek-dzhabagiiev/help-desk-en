import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { centerOf } from '@/motion/reveal';
import { can } from '@/domain/permissions';
import { plural } from '@/domain/format';
import type { Me } from '@/domain/types';
import { useUnreadCount } from '@/state/queries/notifications';
import { useUiPrefs } from '@/state/ui-prefs-context';
import { MeButton } from './MeButton';

export function ThemeToggle() {
  const { prefs, toggleTheme } = useUiPrefs();
  const light = prefs.theme === 'light';
  const label = light ? 'Тёмная тема' : 'Светлая тема';
  return (
    <button
      type="button"
      className="ibtn theme-toggle"
      aria-label={label}
      title={label}
      onClick={e => toggleTheme(centerOf(e.currentTarget))}
    >
      <Icon name={light ? 'moon' : 'sun'} />
    </button>
  );
}

function Bell({ active }: { active: boolean }) {
  const { data: unread = 0 } = useUnreadCount();
  return (
    <Link
      className={active ? 'ibtn bell on' : 'ibtn bell'}
      to="/notifications"
      aria-label={`Уведомления${unread ? `, ${unread} ${plural(unread, 'непрочитанное', 'непрочитанных', 'непрочитанных')}` : ''}`}
      title="Уведомления"
    >
      <Icon name="bell" />
      {unread > 0 && (
        <span className="badge" aria-hidden="true">
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </Link>
  );
}

interface TopToolsProps {
  me: Me;
  current: string;
  /* Есть ли в шапке поиск, а значит и кнопка-лупа для телефона */
  searchable: boolean;
  onSearch: () => void;
}

export function TopTools({ me, current, searchable, onSearch }: TopToolsProps) {
  return (
    <div className="top-tools">
      {searchable && (
        <button type="button" className="ibtn" aria-label="Поиск заявки" onClick={onSearch}>
          <Icon name="search" />
        </button>
      )}
      <ThemeToggle />
      {can.notifications(me) && <Bell active={current.startsWith('/notifications')} />}
      <MeButton me={me} variant="mini" />
    </div>
  );
}
