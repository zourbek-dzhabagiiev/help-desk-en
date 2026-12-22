import type { UserDto } from '@/shared/api';
import type { Me } from './user';

export const mapMe = (u: UserDto): Me => ({
  id: u.id,
  name: u.full_name || u.email,
  email: u.email,
  phone: u.phone || '',
  roles: u.role_codes || [],
  status: u.status,
});
