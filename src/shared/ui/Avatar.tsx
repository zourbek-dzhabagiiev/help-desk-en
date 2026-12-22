import { initials } from '@/shared/lib/format/format';

interface AvatarProps {
  name: string | undefined;
  size?: 'l';
}

export function Avatar({ name, size }: AvatarProps) {
  return (
    <span className={size ? `avatar ${size}` : 'avatar'} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
