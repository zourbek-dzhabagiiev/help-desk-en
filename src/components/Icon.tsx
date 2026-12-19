import type { IconName } from './icon-names';

interface IconProps {
  name: IconName;
  size?: 's' | 'l';
}

/* Значки лежат в спрайте внутри index.html; сам значок скрыт от читалок экрана,
   подпись всегда пишется текстом рядом или в aria-label кнопки */
export function Icon({ name, size }: IconProps) {
  return (
    <svg className={size ? `ic ${size}` : 'ic'} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}
