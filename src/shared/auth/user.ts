import type { NotificationPrefs } from '@/shared/api/notifications/notification';
import type { UserId } from '@/shared/config/ids';
import type { Role, UserStatus } from '@/shared/config/roles';

export interface User {
  id: UserId;
  name: string;
  email: string;
  phone: string;
  roles: Role[];
  status: UserStatus;
  hidden?: boolean;
}

export interface Me extends User {
  prefs?: NotificationPrefs;
}
