import type { UserDto } from '@/shared/api/dto';
import type { Me } from './user';

export const mapMe = (u: UserDto): Me => ({
  id: u.id,
  name: u.full_name || u.email,
  email: u.email,
  phone: u.phone || '',
  roles: u.role_codes || [],
  status: u.status,
});
