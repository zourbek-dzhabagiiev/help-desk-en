import type { ComponentType } from 'react';
import { createHashRouter, type RouteObject } from 'react-router-dom';
import { BootScreen } from '@/layout/BootScreen';
import { NotFound } from '@/shared/ui/state-views';
import { RouteError } from '@/layout/states';
import { animateRouter } from '@/shared/lib/motion/router-motion';
import { HomeGate, ProtectedShell, PublicGate, RoleGuard } from './guards';
import { specFor, type RoutePath } from './table';

/* Каждый экран — отдельный чанк, он загружается при первом переходе */
type ScreenLoader = () => Promise<ComponentType>;

const screen =
  (load: ScreenLoader, Wrap = ({ Screen }: { Screen: ComponentType }) => <Screen />) =>
  async () => {
    const Screen = await load();
    return { element: <Wrap Screen={Screen} /> };
  };

/* Права и раздел меню берутся из таблицы маршрутов, чтобы они не расходились с экранами */
function guarded(path: RoutePath, load: ScreenLoader): RouteObject {
  const spec = specFor(path);
  return {
    path,
    handle: { nav: spec.nav },
    lazy: screen(load, ({ Screen }) => (
      <RoleGuard rule={spec}>
        <Screen />
      </RoleGuard>
    )),
  };
}

export const routes: RouteObject[] = [
  {
    element: <PublicGate />,
    errorElement: <RouteError />,
    HydrateFallback: BootScreen,
    children: [
      {
        path: '/login',
        lazy: screen(async () => (await import('@/pages/auth/ui/LoginScreen')).LoginScreen),
      },
      {
        path: '/register',
        lazy: screen(async () => (await import('@/pages/auth/ui/RegisterScreen')).RegisterScreen),
      },
    ],
  },
  {
    element: <ProtectedShell />,
    errorElement: <RouteError />,
    HydrateFallback: BootScreen,
    children: [
      {
        path: '/',
        lazy: screen(
          async () => (await import('@/pages/home/ui/HomeScreen')).HomeScreen,
          ({ Screen }) => (
            <HomeGate>
              <Screen />
            </HomeGate>
          ),
        ),
      },
      guarded(
        '/tickets',
        async () => (await import('@/pages/tickets/ui/TicketsScreen')).TicketsScreen,
      ),
      guarded(
        '/t/:id',
        async () => (await import('@/pages/ticket/ui/TicketScreen')).TicketScreen,
      ),
      guarded(
        '/new',
        async () =>
          (await import('@/pages/create-ticket/ui/CreateTicketScreen')).CreateTicketScreen,
      ),
      guarded('/map', async () => (await import('@/pages/map/ui/MapScreen')).MapScreen),
      guarded(
        '/notifications',
        async () =>
          (await import('@/pages/notifications/ui/NotificationsScreen')).NotificationsScreen,
      ),
      guarded(
        '/profile',
        async () => (await import('@/pages/profile/ui/ProfileScreen')).ProfileScreen,
      ),
      guarded(
        '/reports',
        async () => (await import('@/pages/reports/ui/ReportsScreen')).ReportsScreen,
      ),
      guarded('/users', async () => (await import('@/pages/users/ui/UsersScreen')).UsersScreen),
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const createRouter = () => animateRouter(createHashRouter(routes));
