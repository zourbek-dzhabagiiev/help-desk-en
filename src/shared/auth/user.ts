import type { NotificationPrefs } from '@/shared/api';
import type { UserId, Role, UserStatus } from '@/shared/config';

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
