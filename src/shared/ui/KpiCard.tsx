import { Link } from 'react-router-dom';
import { CountUp } from './CountUp';
import { Icon } from './Icon';
import type { IconName } from './icon-names';

interface KpiCardProps {
  value: number | string;
  label: string;
  to: string;
  detail?: string;
  icon?: IconName;
  /* Показатель в тревожном состоянии: подсвечивается красным */
  bad?: boolean;
}

export function KpiCard({ value, label, to, detail, icon, bad }: KpiCardProps) {
  return (
    <Link className={bad ? 'panel kpi bad' : 'panel kpi'} to={to}>
      {icon ? (
        <span className="kpi-i">
          <Icon name={icon} />
        </span>
      ) : null}
      <span className="v">
        <CountUp value={value} />
      </span>
      <span className="l">{label}</span>
      {detail ? <span className="d">{detail}</span> : null}
    </Link>
  );
}
