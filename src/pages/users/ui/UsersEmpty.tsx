import { StatePanel } from '@/shared/ui';
import type { UserTab } from '../model/filter';

interface UsersEmptyProps {
  tab: UserTab;
  searching: boolean;
}

export function UsersEmpty({ tab, searching }: UsersEmptyProps) {
  const text = searching
    ? 'Try a different name or email.'
    : tab === 'blocked'
      ? 'No blocked users.'
      : 'When someone signs up, they’ll show up here.';
  return (
    <StatePanel
      icon="users"
      title={tab === 'pending' ? 'No new sign-ups' : 'No one found'}
      text={text}
    />
  );
}
