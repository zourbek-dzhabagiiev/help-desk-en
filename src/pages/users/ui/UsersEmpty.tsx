import { StatePanel } from '@/shared/ui/state-views';
import type { UserTab } from '../model/filter';

interface UsersEmptyProps {
  tab: UserTab;
  searching: boolean;
}

export function UsersEmpty({ tab, searching }: UsersEmptyProps) {
  const text = searching
    ? 'Попробуйте другое имя или почту.'
    : tab === 'blocked'
      ? 'Заблокированных пользователей нет.'
      : 'Когда кто-то зарегистрируется, он появится здесь.';
  return (
    <StatePanel
      icon="users"
      title={tab === 'pending' ? 'Новых регистраций нет' : 'Никого не нашли'}
      text={text}
    />
  );
}
