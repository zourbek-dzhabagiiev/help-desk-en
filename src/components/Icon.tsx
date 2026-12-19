import type { IconName } from './icon-names';

interface IconProps {
  name: IconName;
  size?: 's' | 'l';
  className?: string;
}

/* Значки лежат в спрайте внутри index.html; сам значок скрыт от читалок экрана,
   подпись всегда пишется текстом рядом или в aria-label кнопки */
export function Icon({ name, size, className }: IconProps) {
  const classes = ['ic', size, className].filter(Boolean).join(' ');
  return (
    <svg className={classes} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}
