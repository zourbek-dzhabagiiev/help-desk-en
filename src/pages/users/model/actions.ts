import { isAdmin } from '@/entities/user/model/roles';
import type { Me, User } from '@/shared/auth/user';

export type UserAction = 'approve' | 'roles' | 'block';

/* Что администратор может сделать с аккаунтом. Свой аккаунт не трогаем, чтобы не остаться
   без прав; разблокировка в API не предусмотрена. */
export function userActions(viewer: Me | null, target: User): UserAction[] {
  if (!isAdmin(viewer) || viewer?.id === target.id) return [];
  if (target.status === 'pending_approval') return ['approve'];
  if (target.status === 'blocked') return [];
  return ['roles', 'block'];
}
