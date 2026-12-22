import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './icon-names';

interface EmptyStateProps {
  text: ReactNode;
  icon?: IconName;
  /* Кнопка или ссылка под текстом */
  children?: ReactNode;
}

/* Пустой список внутри панели; полноэкранные состояния — StatePanel в layout */
export function EmptyState({ text, icon = 'inbox', children }: EmptyStateProps) {
  return (
    <div className="state compact">
      <Icon name={icon} />
      <p>{text}</p>
      {children}
    </div>
  );
}
