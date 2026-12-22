import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAdmin } from '@/entities/user/model/roles';
import { BootScreen } from '@/app/layout/BootScreen';
import { RestoreError } from '@/app/layout/RestoreError';
import { Shell } from '@/app/layout/Shell';
import { Forbidden } from '@/entities/user/ui/Forbidden';
import { useSession } from '@/shared/auth/use-session';
import { isAllowed, type AccessRule } from './table';

/* Экраны входа и регистрации: вошедшего пользователя отправляем на главную */
export function PublicGate() {
  const { status } = useSession();
  if (status === 'restoring') return <BootScreen />;
  if (status === 'unreachable') return <RestoreError />;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return <Outlet />;
}

/* Всё остальное доступно только после входа; оболочка рисуется вокруг экрана */
export function ProtectedShell() {
  const { status, me } = useSession();
  if (status === 'restoring') return <BootScreen />;
  if (status === 'unreachable') return <RestoreError />;
  if (status === 'anonymous' || !me) return <Navigate to="/login" replace />;
  return <Shell me={me} />;
}

/* Закрытый раздел показывает «Нет доступа» внутри оболочки, а не перекидывает на другую страницу */
export function RoleGuard({ rule, children }: { rule: AccessRule; children: ReactNode }) {
  const { me } = useSession();
  if (!isAllowed(rule, me)) return <Forbidden roles={rule.roles} />;
  return children;
}

/* Обзор — для администраторов; остальные начинают со списка заявок */
export function HomeGate({ children }: { children: ReactNode }) {
  const { me } = useSession();
  if (!isAdmin(me)) return <Navigate to="/tickets" replace />;
  return children;
}
