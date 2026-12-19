import type { Role } from '@/domain/constants/roles';
import type { UserDto } from '../dto';
import { fetchAll, request } from '../client';

export const fetchUsers = () => fetchAll<UserDto>('/users/');

export const approveUser = (id: number | string, role: Role) =>
  request<UserDto>(`/users/${id}/approve/`, { method: 'POST', body: { role } });

export const blockUser = (id: number | string) =>
  request<UserDto>(`/users/${id}/block/`, { method: 'POST' });

export const addUserRole = (id: number | string, role: Role) =>
  request<UserDto>(`/users/${id}/roles/`, { method: 'POST', body: { role } });

export const removeUserRole = (id: number | string, role: Role) =>
  request<UserDto>(`/users/${id}/roles/${role}/`, { method: 'DELETE' });
