import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useFlip } from '@/shared/lib/hooks/use-flip';
import { BUILDINGS, type Building } from '@/shared/config/campus';

interface BuildingTabsProps {
  current: Building;
  counts: Readonly<Record<Building, number>>;
}

/* Переключатель корпуса из ссылок: выбор живёт в адресе, поэтому это навигация, а не радиокнопки */
export function BuildingTabs({ current, counts }: BuildingTabsProps) {
  const lens = useFlip<HTMLSpanElement>('seg-map');
  const keys = Object.keys(BUILDINGS) as Building[];
  const vars = { '--n': keys.length, '--i': keys.indexOf(current) } as CSSProperties;
  return (
    <div className="seg" role="group" aria-label="Корпус" style={vars}>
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
        Есть просрочка
      </span>
      <span>
        <i className="has" />
        Есть открытые {allTickets ? '' : 'ваши '}заявки
      </span>
      <span>
        <i />
        Заявок нет
      </span>
    </p>
  );
}
