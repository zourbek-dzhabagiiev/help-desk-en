import { Link } from 'react-router-dom';
import { Pill } from './Pill';

export interface LinkTabItem {
  to: string;
  label: string;
  count?: number;
  current: boolean;
}

interface LinkTabsProps {
  items: readonly LinkTabItem[];
  label: string;
  flip?: string;
}

/* Подборки-ссылки: выбор живёт в адресе (`?view=…`), поэтому это навигация, а не вкладки с панелью */
export function LinkTabs({ items, label, flip = 'tabs' }: LinkTabsProps) {
  return (
    <nav className="tabs" aria-label={label}>
      {items.map(item => (
        <Link
          key={item.to}
          className="tab"
          to={item.to}
          aria-current={item.current ? 'true' : undefined}
        >
          {item.current && <Pill name={flip} />}
          {item.label}
          {item.count !== undefined && (
            <>
              {' '}
              <span className="n">{item.count}</span>
            </>
          )}
        </Link>
      ))}
    </nav>
  );
}
