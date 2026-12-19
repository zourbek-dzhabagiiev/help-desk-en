import { useId, type ReactNode } from 'react';

interface PanelProps {
  title?: ReactNode;
  /* Доступное имя, если заголовка нет */
  label?: string;
  count?: number;
  /* Элемент справа в шапке: ссылка или кнопка */
  action?: ReactNode;
  pad?: boolean;
  className?: string;
  children?: ReactNode;
}

export function Panel({ title, label, count, action, pad, className, children }: PanelProps) {
  const titleId = useId();
  const classes = ['panel', pad && 'pad', className].filter(Boolean).join(' ');
  return (
    <section
      className={classes}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : label}
    >
      {title ? (
        <div className="ph">
          <h2 id={titleId}>
            {title}
            {count !== undefined && (
              <>
                {' '}
                <span className="count">{count}</span>
              </>
            )}
          </h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
