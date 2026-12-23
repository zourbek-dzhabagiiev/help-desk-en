import type { IconName } from './icon-names';

interface IconProps {
  name: IconName;
  size?: 's' | 'l';
  className?: string;
}

/* Icons come from a sprite inside index.html; the icon itself is hidden from screen readers,
   the label is always text next to it or the button’s aria-label */
export function Icon({ name, size, className }: IconProps) {
  const classes = ['ic', size, className].filter(Boolean).join(' ');
  return (
    <svg className={classes} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}
