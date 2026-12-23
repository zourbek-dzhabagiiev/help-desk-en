import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './icon-names';

interface EmptyStateProps {
  text: ReactNode;
  icon?: IconName;
  /* A button or link under the text */
  children?: ReactNode;
}

/* An empty list inside a panel; full-screen states use StatePanel */
export function EmptyState({ text, icon = 'inbox', children }: EmptyStateProps) {
  return (
    <div className="state compact">
      <Icon name={icon} />
      <p>{text}</p>
      {children}
    </div>
  );
}
