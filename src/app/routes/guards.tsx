import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAdmin, Forbidden } from '@/entities/user';
import { BootScreen } from '@/app/layout/BootScreen';
import { RestoreError } from '@/app/layout/RestoreError';
import { Shell } from '@/app/layout/Shell';
import { useSession } from '@/shared/auth';
import { isAllowed, type AccessRule } from './table';

/* Sign-in and sign-up screens: a signed-in user is sent to the home page */
export function PublicGate() {
  const { status } = useSession();
  if (status === 'restoring') return <BootScreen />;
  if (status === 'unreachable') return <RestoreError />;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return <Outlet />;
}

/* Everything else requires signing in; the shell is drawn around the screen */
export function ProtectedShell() {
  const { status, me } = useSession();
  if (status === 'restoring') return <BootScreen />;
  if (status === 'unreachable') return <RestoreError />;
  if (status === 'anonymous' || !me) return <Navigate to="/login" replace />;
  return <Shell me={me} />;
}

/* A restricted section shows “Access denied” inside the shell instead of redirecting */
export function RoleGuard({ rule, children }: { rule: AccessRule; children: ReactNode }) {
  const { me } = useSession();
  if (!isAllowed(rule, me)) return <Forbidden roles={rule.roles} />;
  return children;
}

/* Overview is for administrators; everyone else starts at the ticket list */
export function HomeGate({ children }: { children: ReactNode }) {
  const { me } = useSession();
  if (!isAdmin(me)) return <Navigate to="/tickets" replace />;
  return children;
}
