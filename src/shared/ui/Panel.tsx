import { useId, type HTMLAttributes, type ReactNode } from 'react';

interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'className'> {
  title?: ReactNode;
  /* Accessible name when there is no title */
  label?: string;
  count?: number;
  /* Element on the right of the header: a link or a button */
  action?: ReactNode;
  pad?: boolean;
  className?: string;
  children?: ReactNode;
}

export function Panel({
  title,
  label,
  count,
  action,
  pad,
  className,
  children,
  ...rest
}: PanelProps) {
  const titleId = useId();
  const classes = ['panel', pad && 'pad', className].filter(Boolean).join(' ');
  return (
    <section
      {...rest}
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
